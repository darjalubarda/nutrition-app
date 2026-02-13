from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session

from app.db.base import get_db
from app.models.user_dietary_preferences import UserDietaryPreferences, DietType
from app.schemas.dietary_preferences import (
    DietaryPreferencesResponse,
    DietaryPreferencesCreate,
    DietaryPreferencesUpdate,
)
from app.core.security import verify_access_token

router = APIRouter(prefix="/profile", tags=["Dietary Preferences"])


def get_user_id_from_token(authorization: str = Header(None)) -> str:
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


@router.get("/dietary", response_model=DietaryPreferencesResponse)
def get_dietary_preferences(
    db: Session = Depends(get_db),
    user_id: str = Depends(get_user_id_from_token),
):
    """
    Get the current user's dietary preferences.
    Creates default preferences if none exist.
    """
    preferences = db.query(UserDietaryPreferences).filter(
        UserDietaryPreferences.user_id == user_id
    ).first()

    if not preferences:
        # Create default preferences
        preferences = UserDietaryPreferences(
            user_id=user_id,
            diet_type=DietType.omnivore,
            allergies=[],
            custom_allergies=[],
            dislikes=[],
        )
        db.add(preferences)
        db.commit()
        db.refresh(preferences)

    return preferences


@router.put("/dietary", response_model=DietaryPreferencesResponse)
def update_dietary_preferences(
    data: DietaryPreferencesUpdate,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_user_id_from_token),
):
    """
    Update the current user's dietary preferences.
    Creates preferences if none exist.
    """
    preferences = db.query(UserDietaryPreferences).filter(
        UserDietaryPreferences.user_id == user_id
    ).first()

    if not preferences:
        # Create new preferences
        preferences = UserDietaryPreferences(
            user_id=user_id,
            diet_type=data.diet_type or DietType.omnivore,
            allergies=data.allergies or [],
            custom_allergies=data.custom_allergies or [],
            dislikes=data.dislikes or [],
        )
        db.add(preferences)
    else:
        # Update existing preferences
        if data.diet_type is not None:
            preferences.diet_type = data.diet_type
        if data.allergies is not None:
            preferences.allergies = data.allergies
        if data.custom_allergies is not None:
            preferences.custom_allergies = data.custom_allergies
        if data.dislikes is not None:
            preferences.dislikes = data.dislikes

    db.commit()
    db.refresh(preferences)

    return preferences


@router.delete("/dietary", status_code=status.HTTP_204_NO_CONTENT)
def delete_dietary_preferences(
    db: Session = Depends(get_db),
    user_id: str = Depends(get_user_id_from_token),
):
    """
    Delete the current user's dietary preferences (reset to defaults).
    """
    preferences = db.query(UserDietaryPreferences).filter(
        UserDietaryPreferences.user_id == user_id
    ).first()

    if preferences:
        db.delete(preferences)
        db.commit()

    return None
