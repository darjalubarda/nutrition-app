"""Create user_settings table

Revision ID: 012
Revises: 011
Create Date: 2026-02-12

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '012'
down_revision: Union[str, None] = '011'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'user_settings',
        sa.Column('id', sa.CHAR(36), nullable=False),
        sa.Column('user_id', sa.CHAR(36), nullable=False),
        # App Preferences
        sa.Column('units', sa.Enum('metric', 'imperial', name='unitsystem'), nullable=False, server_default='metric'),
        sa.Column('language', sa.String(10), nullable=False, server_default='en'),
        sa.Column('theme', sa.Enum('light', 'dark', 'auto', name='themepreference'), nullable=False, server_default='light'),
        sa.Column('default_view', sa.Enum('daily', 'weekly', name='defaultview'), nullable=False, server_default='daily'),
        # Notifications
        sa.Column('meal_reminders', sa.Boolean(), nullable=False, server_default='1'),
        sa.Column('water_reminders', sa.Boolean(), nullable=False, server_default='0'),
        sa.Column('weekly_reports', sa.Boolean(), nullable=False, server_default='1'),
        sa.Column('recipe_suggestions', sa.Boolean(), nullable=False, server_default='0'),
        sa.Column('shopping_reminders', sa.Boolean(), nullable=False, server_default='0'),
        # Reminder times
        sa.Column('breakfast_reminder_time', sa.String(5), nullable=True, server_default='08:00'),
        sa.Column('lunch_reminder_time', sa.String(5), nullable=True, server_default='12:30'),
        sa.Column('dinner_reminder_time', sa.String(5), nullable=True, server_default='19:00'),
        # Timestamps
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
    )
    op.create_index(
        op.f('ix_user_settings_user_id'),
        'user_settings',
        ['user_id'],
        unique=True
    )


def downgrade() -> None:
    op.drop_index(op.f('ix_user_settings_user_id'), table_name='user_settings')
    op.drop_table('user_settings')
    op.execute("DROP TYPE IF EXISTS unitsystem")
    op.execute("DROP TYPE IF EXISTS themepreference")
    op.execute("DROP TYPE IF EXISTS defaultview")
