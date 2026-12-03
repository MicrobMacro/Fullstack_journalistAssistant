from datetime import date, datetime

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, ForeignKeyConstraint, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from .database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(254), unique=True)
    password_hash: Mapped[str] = mapped_column(String(255))


class RefreshSession(Base):
    __tablename__ = "refresh_sessions"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class Investigation(Base):
    __tablename__ = "investigations"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(160))
    description: Mapped[str] = mapped_column(String(2000))
    status: Mapped[str] = mapped_column(String(20))
    owner_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)


class CaseRecord:
    id: Mapped[int] = mapped_column(primary_key=True)
    investigation_id: Mapped[int] = mapped_column(
        ForeignKey("investigations.id", ondelete="CASCADE"), index=True
    )
    title: Mapped[str] = mapped_column(String(160))


class Source(CaseRecord, Base):
    __tablename__ = "sources"
    __table_args__ = (UniqueConstraint("investigation_id", "id"),)

    description: Mapped[str] = mapped_column(String(2000))
    trust: Mapped[str] = mapped_column(String(20))


class Connection(CaseRecord, Base):
    __tablename__ = "connections"
    __table_args__ = (
        ForeignKeyConstraint(
            ["investigation_id", "from_id"], ["sources.investigation_id", "sources.id"],
            ondelete="CASCADE",
        ),
        ForeignKeyConstraint(
            ["investigation_id", "to_id"], ["sources.investigation_id", "sources.id"],
            ondelete="CASCADE",
        ),
        CheckConstraint("from_id <> to_id"),
    )

    from_id: Mapped[int]
    to_id: Mapped[int]


class Event(CaseRecord, Base):
    __tablename__ = "events"

    description: Mapped[str] = mapped_column(String(2000))
    date: Mapped[date]


class Evidence(CaseRecord, Base):
    __tablename__ = "evidence"

    description: Mapped[str] = mapped_column(String(2000))
    url: Mapped[str] = mapped_column(String(2083))
