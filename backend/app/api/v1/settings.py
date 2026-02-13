from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from typing import Optional

from app.db.base import get_db
from app.models.user_settings import (
    UserSettings,
    UnitSystem,
    ThemePreference,
    DefaultView,
)
from app.schemas.user_settings import (
    UserSettingsUpdate,
    UserSettingsResponse,
)
from app.core.security import verify_access_token

router = APIRouter(prefix="/settings", tags=["Settings"])


def get_current_user_id(authorization: Optional[str] = Header(None)) -> str:
    """Extract and verify user ID from Authorization header."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid authorization header",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = authorization.replace("Bearer ", "")
    user_id = verify_access_token(token)

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return user_id


@router.get("", response_model=UserSettingsResponse)
def get_settings(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """
    Get the current user's settings.

    Returns default settings if not yet created.
    """
    settings = db.query(UserSettings).filter(
        UserSettings.user_id == user_id
    ).first()

    if not settings:
        settings = UserSettings(user_id=user_id)
        db.add(settings)
        db.commit()
        db.refresh(settings)

    return settings


@router.put("", response_model=UserSettingsResponse)
def update_settings(
    data: UserSettingsUpdate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """
    Update the current user's settings.

    Creates new settings if they don't exist.
    """
    settings = db.query(UserSettings).filter(
        UserSettings.user_id == user_id
    ).first()

    if not settings:
        settings = UserSettings(user_id=user_id)
        db.add(settings)

    # App Preferences
    if data.units is not None:
        settings.units = UnitSystem(data.units.value)
    if data.language is not None:
        settings.language = data.language
    if data.theme is not None:
        settings.theme = ThemePreference(data.theme.value)
    if data.default_view is not None:
        settings.default_view = DefaultView(data.default_view.value)

    # Notifications
    if data.meal_reminders is not None:
        settings.meal_reminders = data.meal_reminders
    if data.water_reminders is not None:
        settings.water_reminders = data.water_reminders
    if data.weekly_reports is not None:
        settings.weekly_reports = data.weekly_reports
    if data.recipe_suggestions is not None:
        settings.recipe_suggestions = data.recipe_suggestions
    if data.shopping_reminders is not None:
        settings.shopping_reminders = data.shopping_reminders

    # Reminder times
    if data.breakfast_reminder_time is not None:
        settings.breakfast_reminder_time = data.breakfast_reminder_time
    if data.lunch_reminder_time is not None:
        settings.lunch_reminder_time = data.lunch_reminder_time
    if data.dinner_reminder_time is not None:
        settings.dinner_reminder_time = data.dinner_reminder_time

    db.commit()
    db.refresh(settings)

    return settings
