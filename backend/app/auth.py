from datetime import datetime, timedelta, timezone
from hashlib import sha256
from secrets import token_urlsafe
from typing import Annotated

import jwt
from fastapi import APIRouter, Cookie, Depends, HTTPException, Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pwdlib import PasswordHash
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError

from .config import cookie_secure, get_jwt_secret
from .database import Db
from .models import RefreshSession, User

router = APIRouter(prefix="/api/auth", tags=["auth"])
jwt_secret = get_jwt_secret()
passwords = PasswordHash.recommended()
dummy_hash = passwords.hash(token_urlsafe())
bearer = HTTPBearer(auto_error=False)
access_lifetime = timedelta(minutes=15)
refresh_lifetime = timedelta(days=7)
cookie_name = "factura_refresh"
cookie_path = "/api/auth"
RefreshCookie = Annotated[str | None, Cookie(alias=cookie_name)]


class Credentials(BaseModel):
    email: EmailStr
    password: Annotated[str, Field(min_length=8, max_length=128)]


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: str


class AccessToken(BaseModel):
    access_token: str


def now():
    return datetime.now(timezone.utc)


def digest(token):
    return sha256(token.encode()).hexdigest()


def unauthorized(message="Войдите в свою учётную запись"):
    return HTTPException(401, message, headers={"WWW-Authenticate": "Bearer"})


def access_token(session):
    claims = {
        "sub": str(session.user_id),
        "sid": session.id,
        "iat": now(),
        "exp": now() + access_lifetime,
    }
    return AccessToken(access_token=jwt.encode(claims, jwt_secret, algorithm="HS256"))


def current_user(db: Db, auth: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)]):
    if auth is None:
        raise unauthorized()
    try:
        claims = jwt.decode(
            auth.credentials, jwt_secret, algorithms=["HS256"],
            options={"require": ["sub", "sid", "exp", "iat"]},
        )
        user_id, session_id = int(claims["sub"]), int(claims["sid"])
    except (jwt.InvalidTokenError, TypeError, ValueError):
        raise unauthorized("Срок доступа истёк или токен недействителен") from None

    user = db.scalar(
        select(User).join(RefreshSession, RefreshSession.user_id == User.id).where(
            User.id == user_id, RefreshSession.id == session_id, RefreshSession.expires_at > now(),
        )
    )
    if user is None:
        raise unauthorized("Сессия завершена")
    return user


CurrentUser = Annotated[User, Depends(current_user)]


@router.post("/register", response_model=UserOut, status_code=201)
def register(payload: Credentials, db: Db):
    user = User(email=payload.email.lower(), password_hash=passwords.hash(payload.password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Аккаунт с таким адресом уже существует") from None
    db.refresh(user)
    return user


@router.post("/login", response_model=AccessToken)
def login(payload: Credentials, db: Db, response: Response):
    user = db.scalar(select(User).where(User.email == payload.email.lower()))
    valid = passwords.verify(payload.password, user.password_hash if user else dummy_hash)
    if not valid or user is None:
        raise unauthorized("Неверная почта или пароль")
    token = token_urlsafe(32)
    session = RefreshSession(user_id=user.id, token_hash=digest(token), expires_at=now() + refresh_lifetime)
    db.add(session)
    db.commit()
    db.refresh(session)
    response.set_cookie(
        key=cookie_name, value=token, httponly=True, secure=cookie_secure,
        samesite="strict", path=cookie_path, max_age=int(refresh_lifetime.total_seconds()),
    )
    return access_token(session)


@router.post("/refresh", response_model=AccessToken)
def refresh(db: Db, refresh_cookie: RefreshCookie = None):
    if not refresh_cookie:
        raise unauthorized("Сессия завершена")
    session = db.scalar(select(RefreshSession).where(
        RefreshSession.token_hash == digest(refresh_cookie), RefreshSession.expires_at > now(),
    ))
    if session is None:
        raise unauthorized("Срок сессии истёк или токен недействителен")
    return access_token(session)


@router.post("/logout", status_code=204)
def logout(db: Db, response: Response, refresh_cookie: RefreshCookie = None):
    if refresh_cookie:
        db.execute(delete(RefreshSession).where(RefreshSession.token_hash == digest(refresh_cookie)))
        db.commit()
    response.delete_cookie(cookie_name, path=cookie_path, secure=cookie_secure, httponly=True, samesite="strict")


@router.get("/me", response_model=UserOut)
def me(user: CurrentUser):
    return user
