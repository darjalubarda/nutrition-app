from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from typing import Optional

from app.db.base import get_db
from app.models.user_nutrition_targets import UserNutritionTargets
from app.schemas.nutrition_targets import (
    NutritionTargetsUpdate,
    NutritionTargetsResponse,
)
from app.core.security import verify_access_token

router = APIRouter(prefix="/nutrition", tags=["Nutrition"])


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


@router.get("/targets", response_model=NutritionTargetsResponse)
def get_nutrition_targets(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """
    Get the current user's nutrition targets.

    Returns empty targets with defaults if not yet created.
    """
    targets = db.query(UserNutritionTargets).filter(
        UserNutritionTargets.user_id == user_id
    ).first()

    if not targets:
        # Create default targets for user
        targets = UserNutritionTargets(user_id=user_id)
        db.add(targets)
        db.commit()
        db.refresh(targets)

    return targets


@router.put("/targets", response_model=NutritionTargetsResponse)
def update_nutrition_targets(
    data: NutritionTargetsUpdate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """
    Update the current user's nutrition targets.

    Creates new targets if they don't exist.
    """
    targets = db.query(UserNutritionTargets).filter(
        UserNutritionTargets.user_id == user_id
    ).first()

    if not targets:
        targets = UserNutritionTargets(user_id=user_id)
        db.add(targets)

    # Update fields
    if data.calories is not None:
        targets.calories = data.calories
    if data.carb_percent is not None:
        targets.carb_percent = data.carb_percent
    if data.protein_percent is not None:
        targets.protein_percent = data.protein_percent
    if data.fat_percent is not None:
        targets.fat_percent = data.fat_percent
    if data.macro_preset is not None:
        targets.macro_preset = data.macro_preset
    if data.fiber is not None:
        targets.fiber = data.fiber
    if data.water is not None:
        targets.water = data.water
    if data.meals_per_day is not None:
        targets.meals_per_day = data.meals_per_day
    if data.meal_distribution is not None:
        targets.meal_distribution = [m.model_dump() for m in data.meal_distribution]

    db.commit()
    db.refresh(targets)

    return targets
