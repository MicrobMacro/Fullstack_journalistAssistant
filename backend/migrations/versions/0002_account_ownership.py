"""Add user accounts, refresh sessions and investigation ownership."""

import sqlalchemy as sa
from alembic import op

revision = "0002_account_ownership"
down_revision = "0001_investigations"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("email", sa.String(254), nullable=False, unique=True),
        sa.Column("password_hash", sa.String(255), nullable=False),
        if_not_exists=True,
    )
    op.create_table(
        "refresh_sessions",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("token_hash", sa.String(64), nullable=False, unique=True),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        if_not_exists=True,
    )
    op.create_index("ix_refresh_sessions_user_id", "refresh_sessions", ["user_id"], if_not_exists=True)

    columns = sa.inspect(op.get_bind()).get_columns("investigations")
    if not any(column["name"] == "owner_id" for column in columns):
        op.add_column(
            "investigations",
            sa.Column("owner_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=True),
        )
    op.create_index("ix_investigations_owner_id", "investigations", ["owner_id"], if_not_exists=True)


def downgrade() -> None:
    op.drop_column("investigations", "owner_id")
    op.drop_table("refresh_sessions")
    op.drop_table("users")
