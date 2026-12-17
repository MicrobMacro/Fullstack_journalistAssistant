import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import URL

load_dotenv(Path(__file__).resolve().parents[2] / ".env")

database_url = URL.create(
    "postgresql+psycopg",
    username=os.getenv("POSTGRES_USER", "factura"),
    password=os.getenv("POSTGRES_PASSWORD"),
    host=os.getenv("POSTGRES_HOST", "127.0.0.1"),
    port=int(os.getenv("POSTGRES_PORT", "55432")),
    database=os.getenv("POSTGRES_DB", "factura"),
)
frontend_origin = os.getenv("FRONTEND_ORIGIN", "http://127.0.0.1:5173")
cookie_secure = os.getenv("COOKIE_SECURE", "false").lower() == "true"


def get_jwt_secret() -> str:
    secret = os.getenv("JWT_SECRET", "")
    if len(secret) < 32:
        raise RuntimeError("Укажите JWT_SECRET длиной не менее 32 символов в .env")
    return secret
