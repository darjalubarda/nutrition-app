from pydantic import BaseModel, Field, field_validator
from typing import Optional
from datetime import datetime
from enum import Enum
import re


class UnitSystemEnum(str, Enum):
    metric = "metric"
    imperial = "imperial"


class ThemePreferenceEnum(str, Enum):
    light = "light"
    dark = "dark"
    auto = "auto"


class DefaultViewEnum(str, Enum):
    daily = "daily"
    weekly = "weekly"


class UserSettingsBase(BaseModel):
    """Base schema for user settings."""
    # App Preferences
    units: Optional[UnitSystemEnum] = None
    language: Optional[str] = Field(None, max_length=10)
    theme: Optional[ThemePreferenceEnum] = None
    default_view: Optional[DefaultViewEnum] = None

    # Notifications
    meal_reminders: Optional[bool] = None
    water_reminders: Optional[bool] = None
    weekly_reports: Optional[bool] = None
    recipe_suggestions: Optional[bool] = None
    shopping_reminders: Optional[bool] = None

    # Reminder times (HH:MM format)
    breakfast_reminder_time: Optional[str] = Field(None, max_length=5)
    lunch_reminder_time: Optional[str] = Field(None, max_length=5)
    dinner_reminder_time: Optional[str] = Field(None, max_length=5)

    @field_validator('breakfast_reminder_time', 'lunch_reminder_time', 'dinner_reminder_time')
    @classmethod
    def validate_time_format(cls, v):
        if v is not None and not re.match(r'^([01]\d|2[0-3]):[0-5]\d$', v):
            raise ValueError('Time must be in HH:MM format (00:00 - 23:59)')
        return v


class UserSettingsUpdate(UserSettingsBase):
    """Schema for updating user settings."""
    pass


class UserSettingsResponse(UserSettingsBase):
    """Schema for user settings response."""
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
