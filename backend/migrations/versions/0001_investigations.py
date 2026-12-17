"""Create the investigations and related records schema."""

import sqlalchemy as sa
from alembic import op

revision = "0001_investigations"
down_revision = None
branch_labels = None
depends_on = None


def record_columns():
    return (
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("investigation_id", sa.Integer(), sa.ForeignKey("investigations.id", ondelete="CASCADE"), nullable=False),
    )


def upgrade() -> None:
    # These tables may already exist in a database created before Alembic.
    op.create_table(
        "investigations",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("title", sa.String(160), nullable=False),
        sa.Column("description", sa.String(2000), nullable=False),
        sa.Column("status", sa.String(20), nullable=False),
        if_not_exists=True,
    )
    op.create_table(
        "sources",
        *record_columns(),
        sa.Column("title", sa.String(160), nullable=False),
        sa.Column("description", sa.String(2000), nullable=False),
        sa.Column("trust", sa.String(20), nullable=False),
        sa.UniqueConstraint("investigation_id", "id"),
        if_not_exists=True,
    )
    op.create_table(
        "connections",
        *record_columns(),
        sa.Column("title", sa.String(160), nullable=False),
        sa.Column("from_id", sa.Integer(), nullable=False),
        sa.Column("to_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(
            ["investigation_id", "from_id"], ["sources.investigation_id", "sources.id"], ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["investigation_id", "to_id"], ["sources.investigation_id", "sources.id"], ondelete="CASCADE",
        ),
        sa.CheckConstraint("from_id <> to_id"),
        if_not_exists=True,
    )
    op.create_table(
        "events",
        *record_columns(),
        sa.Column("title", sa.String(160), nullable=False),
        sa.Column("description", sa.String(2000), nullable=False),
        sa.Column("date", sa.Date(), nullable=False),
        if_not_exists=True,
    )
    op.create_table(
        "evidence",
        *record_columns(),
        sa.Column("title", sa.String(160), nullable=False),
        sa.Column("description", sa.String(2000), nullable=False),
        sa.Column("url", sa.String(2083), nullable=False),
        if_not_exists=True,
    )
    for table in ("sources", "connections", "events", "evidence"):
        op.create_index(f"ix_{table}_investigation_id", table, ["investigation_id"], if_not_exists=True)


def downgrade() -> None:
    for table in ("evidence", "events", "connections", "sources", "investigations"):
        op.drop_table(table)
