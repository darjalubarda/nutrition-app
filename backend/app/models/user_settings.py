import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, Integer, Float, DateTime, ForeignKey, JSON, Enum as SQLEnum
from sqlalchemy.dialects.mysql import CHAR
from sqlalchemy.orm import relationship
from app.db.base import Base
import enum


class UnitSystem(str, enum.Enum):
    metric = "metric"
    imperial = "imperial"


class ThemePreference(str, enum.Enum):
    light = "light"
    dark = "dark"
    auto = "auto"


class DefaultView(str, enum.Enum):
    daily = "daily"
    weekly = "weekly"


class UserSettings(Base):
    __tablename__ = "user_settings"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(CHAR(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)

    # App Preferences
    units = Column(SQLEnum(UnitSystem), nullable=False, default=UnitSystem.metric)
    language = Column(String(10), nullable=False, default="en")
    theme = Column(SQLEnum(ThemePreference), nullable=False, default=ThemePreference.light)
    default_view = Column(SQLEnum(DefaultView), nullable=False, default=DefaultView.daily)

    # Notifications
    meal_reminders = Column(Boolean, nullable=False, default=True)
    water_reminders = Column(Boolean, nullable=False, default=False)
    weekly_reports = Column(Boolean, nullable=False, default=True)
    recipe_suggestions = Column(Boolean, nullable=False, default=False)
    shopping_reminders = Column(Boolean, nullable=False, default=False)

    # Reminder times (stored as HH:MM strings)
    breakfast_reminder_time = Column(String(5), nullable=True, default="08:00")
    lunch_reminder_time = Column(String(5), nullable=True, default="12:30")
    dinner_reminder_time = Column(String(5), nullable=True, default="19:00")

    # Relationships
    user = relationship("User", back_populates="settings")

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )

    def __repr__(self):
        return f"<UserSettings user_id={self.user_id}>"
