"""Add surname, date_of_birth, city to users table

Revision ID: 007
Revises: 006
Create Date: 2026-02-10

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '007'
down_revision: Union[str, None] = '006'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('users', sa.Column('surname', sa.String(255), nullable=True))
    op.add_column('users', sa.Column('date_of_birth', sa.Date(), nullable=True))
    op.add_column('users', sa.Column('city', sa.String(255), nullable=True))


def downgrade() -> None:
    op.drop_column('users', 'city')
    op.drop_column('users', 'date_of_birth')
    op.drop_column('users', 'surname')
