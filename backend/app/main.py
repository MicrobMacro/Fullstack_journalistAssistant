from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text

from .auth import router as auth_router
from .config import frontend_origin
from .database import Base, engine
from .routes import router


@asynccontextmanager
async def lifespan(app: FastAPI):
    with engine.begin() as connection:
        connection.execute(text("SELECT pg_advisory_xact_lock(917403)"))
        Base.metadata.create_all(connection)
        connection.execute(text(
            "ALTER TABLE investigations ADD COLUMN IF NOT EXISTS owner_id integer "
            "REFERENCES users(id) ON DELETE CASCADE"
        ))
        connection.execute(text("CREATE INDEX IF NOT EXISTS ix_investigations_owner_id ON investigations (owner_id)"))
    yield


app = FastAPI(title="Фактура", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_origin],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth_router)
app.include_router(router)


@app.exception_handler(RequestValidationError)
async def validation_error(request: Request, error: RequestValidationError):
    details = [
        {key: item[key] for key in ("loc", "msg", "type")}
        for item in error.errors()
    ]
    return JSONResponse(status_code=422, content={"detail": details})


@app.get("/api/health")
def health():
    return {"status": "ok"}
