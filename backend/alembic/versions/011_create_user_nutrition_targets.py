"""Create user_nutrition_targets table

Revision ID: 011
Revises: 010
Create Date: 2026-02-12

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '011'
down_revision: Union[str, None] = '010'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'user_nutrition_targets',
        sa.Column('id', sa.CHAR(36), nullable=False),
        sa.Column('user_id', sa.CHAR(36), nullable=False),
        sa.Column('calories', sa.Integer(), nullable=True),
        sa.Column('carb_percent', sa.Integer(), nullable=True, server_default='40'),
        sa.Column('protein_percent', sa.Integer(), nullable=True, server_default='30'),
        sa.Column('fat_percent', sa.Integer(), nullable=True, server_default='30'),
        sa.Column('macro_preset', sa.String(50), nullable=True, server_default='balanced'),
        sa.Column('fiber', sa.Integer(), nullable=True, server_default='25'),
        sa.Column('water', sa.Float(), nullable=True, server_default='2.0'),
        sa.Column('meals_per_day', sa.Integer(), nullable=True, server_default='4'),
        sa.Column('meal_distribution', sa.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
    )
    op.create_index(
        op.f('ix_user_nutrition_targets_user_id'),
        'user_nutrition_targets',
        ['user_id'],
        unique=True
    )


def downgrade() -> None:
    op.drop_index(op.f('ix_user_nutrition_targets_user_id'), table_name='user_nutrition_targets')
    op.drop_table('user_nutrition_targets')
