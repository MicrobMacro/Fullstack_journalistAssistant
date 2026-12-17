import logging

from alembic import context
from sqlalchemy import create_engine, text
from sqlalchemy.pool import NullPool

from app.config import database_url
from app.models import Base


if context.is_offline_mode():
    raise RuntimeError("Для миграции требуется подключение к PostgreSQL для проверки существующей схемы.")

logging.basicConfig(level=logging.INFO, format="%(levelname)s [%(name)s] %(message)s")
migration_engine = create_engine(database_url, poolclass=NullPool)
with migration_engine.begin() as connection:
    # Serialize upgrades before Alembic reads the current revision.
    connection.execute(text("SELECT pg_advisory_xact_lock(917403)"))
    context.configure(connection=connection, target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()
