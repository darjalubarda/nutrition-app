"""Create user_health_profiles table

Revision ID: 004
Revises: 003
Create Date: 2026-02-10

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '004'
down_revision: Union[str, None] = '003'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'user_health_profiles',
        sa.Column('id', sa.CHAR(36), nullable=False),
        sa.Column('user_id', sa.CHAR(36), nullable=False),
        sa.Column('height', sa.Float(), nullable=True),
        sa.Column('height_unit', sa.Enum('cm', 'ft', name='heightunit'), nullable=False, server_default='cm'),
        sa.Column('current_weight', sa.Float(), nullable=True),
        sa.Column('target_weight', sa.Float(), nullable=True),
        sa.Column('weight_unit', sa.Enum('kg', 'lbs', name='weightunit'), nullable=False, server_default='kg'),
        sa.Column('fitness_goal', sa.Enum('lose_weight', 'maintain_weight', 'gain_muscle', 'improve_health', name='fitnessgoal'), nullable=True),
        sa.Column('target_date', sa.Date(), nullable=True),
        sa.Column('activity_level', sa.Enum('sedentary', 'lightly_active', 'moderately_active', 'very_active', 'athlete', name='activitylevel'), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
    )
    op.create_index(
        op.f('ix_user_health_profiles_user_id'),
        'user_health_profiles',
        ['user_id'],
        unique=True
    )


def downgrade() -> None:
    op.drop_index(op.f('ix_user_health_profiles_user_id'), table_name='user_health_profiles')
    op.drop_table('user_health_profiles')

    # Drop enum types
    op.execute("DROP TYPE IF EXISTS heightunit")
    op.execute("DROP TYPE IF EXISTS weightunit")
    op.execute("DROP TYPE IF EXISTS fitnessgoal")
    op.execute("DROP TYPE IF EXISTS activitylevel")
