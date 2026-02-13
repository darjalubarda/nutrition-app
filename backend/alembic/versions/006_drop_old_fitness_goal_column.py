"""Drop deprecated fitness_goal column

Revision ID: 006
Revises: 005
Create Date: 2026-02-10

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '006'
down_revision: Union[str, None] = '005'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Drop the old single-value fitness_goal column
    op.drop_column('user_health_profiles', 'fitness_goal')


def downgrade() -> None:
    # Re-add the old fitness_goal column
    op.add_column(
        'user_health_profiles',
        sa.Column('fitness_goal', sa.Enum('lose_weight', 'maintain_weight', 'gain_muscle', 'improve_health', name='fitnessgoal'), nullable=True)
    )
