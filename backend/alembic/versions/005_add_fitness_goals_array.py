"""Add fitness_goals JSON column for multiselect

Revision ID: 005
Revises: 004
Create Date: 2026-02-10

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '005'
down_revision: Union[str, None] = '004'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add fitness_goals column as JSON to support multiple selections
    op.add_column(
        'user_health_profiles',
        sa.Column('fitness_goals', sa.JSON(), nullable=True)
    )


def downgrade() -> None:
    op.drop_column('user_health_profiles', 'fitness_goals')
