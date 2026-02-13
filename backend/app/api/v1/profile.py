from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from typing import Optional

from app.db.base import get_db
from app.models.user_health_profile import (
    UserHealthProfile,
    ActivityLevel,
    WeightUnit,
    HeightUnit,
)
from app.schemas.health_profile import (
    HealthProfileCreate,
    HealthProfileUpdate,
    HealthProfileResponse,
)
from app.services.auth import AuthService
from app.core.security import verify_access_token

router = APIRouter(prefix="/profile", tags=["Profile"])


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


@router.get("/health", response_model=HealthProfileResponse)
def get_health_profile(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """
    Get the current user's health profile.

    Returns empty profile with defaults if not yet created.
    """
    profile = db.query(UserHealthProfile).filter(
        UserHealthProfile.user_id == user_id
    ).first()

    if not profile:
        # Create empty profile for user
        profile = UserHealthProfile(
            user_id=user_id,
            height_unit=HeightUnit.cm,
            weight_unit=WeightUnit.kg,
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)

    return HealthProfileResponse.from_orm_with_calculations(profile)


@router.put("/health", response_model=HealthProfileResponse)
def update_health_profile(
    data: HealthProfileUpdate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """
    Update the current user's health profile.

    Creates a new profile if one doesn't exist.
    """
    profile = db.query(UserHealthProfile).filter(
        UserHealthProfile.user_id == user_id
    ).first()

    if not profile:
        # Create new profile
        profile = UserHealthProfile(user_id=user_id)
        db.add(profile)

    # Update fields - log incoming data for debugging
    import logging
    logger = logging.getLogger(__name__)
    logger.info(f"Updating health profile with data: {data.model_dump()}")

    if data.height is not None:
        profile.height = data.height
    if data.height_unit is not None:
        profile.height_unit = HeightUnit(data.height_unit.value)
    if data.current_weight is not None:
        profile.current_weight = data.current_weight
    if data.target_weight is not None:
        profile.target_weight = data.target_weight
    if data.weight_unit is not None:
        profile.weight_unit = WeightUnit(data.weight_unit.value)
    if data.fitness_goals is not None:
        profile.fitness_goals = [g.value for g in data.fitness_goals]
    # Always update target_date (even to None) to allow clearing
    profile.target_date = data.target_date
    if data.activity_level is not None:
        profile.activity_level = ActivityLevel(data.activity_level.value)

    # Body composition fields
    if data.body_fat_percentage is not None:
        profile.body_fat_percentage = data.body_fat_percentage
    if data.muscle_mass is not None:
        profile.muscle_mass = data.muscle_mass
    if data.waist_circumference is not None:
        profile.waist_circumference = data.waist_circumference
    if data.hip_circumference is not None:
        profile.hip_circumference = data.hip_circumference
    if data.neck_circumference is not None:
        profile.neck_circumference = data.neck_circumference

    db.commit()
    db.refresh(profile)

    return HealthProfileResponse.from_orm_with_calculations(profile)


@router.delete("/health", status_code=status.HTTP_204_NO_CONTENT)
def delete_health_profile(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """
    Delete the current user's health profile.

    Resets all health data.
    """
    profile = db.query(UserHealthProfile).filter(
        UserHealthProfile.user_id == user_id
    ).first()

    if profile:
        db.delete(profile)
        db.commit()

    return None
