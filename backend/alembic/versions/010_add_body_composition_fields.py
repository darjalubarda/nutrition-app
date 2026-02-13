"""Add body composition fields to health profiles

Revision ID: 010
Revises: 009
Create Date: 2026-02-11

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '010'
down_revision: Union[str, None] = '009'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        'user_health_profiles',
        sa.Column('body_fat_percentage', sa.Float(), nullable=True)
    )
    op.add_column(
        'user_health_profiles',
        sa.Column('muscle_mass', sa.Float(), nullable=True)
    )
    op.add_column(
        'user_health_profiles',
        sa.Column('waist_circumference', sa.Float(), nullable=True)
    )
    op.add_column(
        'user_health_profiles',
        sa.Column('hip_circumference', sa.Float(), nullable=True)
    )
    op.add_column(
        'user_health_profiles',
        sa.Column('neck_circumference', sa.Float(), nullable=True)
    )


def downgrade() -> None:
    op.drop_column('user_health_profiles', 'neck_circumference')
    op.drop_column('user_health_profiles', 'hip_circumference')
    op.drop_column('user_health_profiles', 'waist_circumference')
    op.drop_column('user_health_profiles', 'muscle_mass')
    op.drop_column('user_health_profiles', 'body_fat_percentage')
