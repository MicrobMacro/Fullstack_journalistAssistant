from collections.abc import Iterator
from typing import Annotated

from fastapi import Depends
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session

from .config import database_url

engine = create_engine(database_url, pool_pre_ping=True)


class Base(DeclarativeBase):
    pass


def get_session() -> Iterator[Session]:
    """Provide one session per request and close it when the request ends."""
    with Session(engine) as session:
        yield session


Db = Annotated[Session, Depends(get_session)]
