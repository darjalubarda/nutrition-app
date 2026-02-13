"""Add gender column to users table

Revision ID: 009
Revises: 008
Create Date: 2026-02-11

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '009'
down_revision: Union[str, None] = '008'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        'users',
        sa.Column('gender', sa.Enum('male', 'female', name='gender'), nullable=True)
    )


def downgrade() -> None:
    op.drop_column('users', 'gender')
    op.execute("DROP TYPE IF EXISTS gender")
