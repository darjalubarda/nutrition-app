from pydantic import BaseModel, Field, field_validator
from typing import Optional, List
from datetime import date, datetime
from enum import Enum


class FitnessGoalEnum(str, Enum):
    lose_weight = "lose_weight"
    maintain_weight = "maintain_weight"
    gain_muscle = "gain_muscle"
    improve_health = "improve_health"


class ActivityLevelEnum(str, Enum):
    sedentary = "sedentary"
    lightly_active = "lightly_active"
    moderately_active = "moderately_active"
    very_active = "very_active"
    athlete = "athlete"


class WeightUnitEnum(str, Enum):
    kg = "kg"
    lbs = "lbs"


class HeightUnitEnum(str, Enum):
    cm = "cm"
    ft = "ft"


class HealthProfileBase(BaseModel):
    """Base schema for health profile."""
    height: Optional[float] = Field(None, gt=0, description="Height value")
    height_unit: HeightUnitEnum = Field(default=HeightUnitEnum.cm, description="Height unit (cm or ft)")
    current_weight: Optional[float] = Field(None, gt=0, description="Current weight")
    target_weight: Optional[float] = Field(None, gt=0, description="Target weight")
    weight_unit: WeightUnitEnum = Field(default=WeightUnitEnum.kg, description="Weight unit (kg or lbs)")
    fitness_goals: Optional[List[FitnessGoalEnum]] = Field(None, description="List of fitness goals")
    target_date: Optional[date] = Field(None, description="Target date for goal")
    activity_level: Optional[ActivityLevelEnum] = Field(None, description="Activity level")

    # Advanced body composition measurements
    body_fat_percentage: Optional[float] = Field(None, ge=1, le=70, description="Body fat percentage (1-70%)")
    muscle_mass: Optional[float] = Field(None, gt=0, description="Muscle mass in weight unit")
    waist_circumference: Optional[float] = Field(None, gt=0, description="Waist circumference in cm")
    hip_circumference: Optional[float] = Field(None, gt=0, description="Hip circumference in cm")
    neck_circumference: Optional[float] = Field(None, gt=0, description="Neck circumference in cm")

    @field_validator('height')
    @classmethod
    def validate_height(cls, v, info):
        if v is not None:
            # Get height unit from values if available
            height_unit = info.data.get('height_unit', HeightUnitEnum.cm)
            if height_unit == HeightUnitEnum.cm:
                if v < 50 or v > 300:
                    raise ValueError('Height must be between 50-300 cm')
            else:  # ft
                if v < 2 or v > 9:
                    raise ValueError('Height must be between 2-9 ft')
        return v

    @field_validator('current_weight', 'target_weight')
    @classmethod
    def validate_weight(cls, v, info):
        if v is not None:
            weight_unit = info.data.get('weight_unit', WeightUnitEnum.kg)
            if weight_unit == WeightUnitEnum.kg:
                if v < 20 or v > 500:
                    raise ValueError('Weight must be between 20-500 kg')
            else:  # lbs
                if v < 44 or v > 1100:
                    raise ValueError('Weight must be between 44-1100 lbs')
        return v


class HealthProfileCreate(HealthProfileBase):
    """Schema for creating a health profile."""
    pass


class HealthProfileUpdate(HealthProfileBase):
    """Schema for updating a health profile."""
    pass


class HealthProfileResponse(HealthProfileBase):
    """Schema for health profile response."""
    id: str
    user_id: str
    bmi: Optional[float] = None
    lean_body_mass: Optional[float] = None
    waist_to_hip_ratio: Optional[float] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}

    @classmethod
    def from_orm_with_calculations(cls, profile):
        """Create response from ORM object with calculated values."""
        data = {
            "id": profile.id,
            "user_id": profile.user_id,
            "height": profile.height,
            "height_unit": profile.height_unit.value if profile.height_unit else "cm",
            "current_weight": profile.current_weight,
            "target_weight": profile.target_weight,
            "weight_unit": profile.weight_unit.value if profile.weight_unit else "kg",
            "fitness_goals": profile.fitness_goals,
            "target_date": profile.target_date,
            "activity_level": profile.activity_level.value if profile.activity_level else None,
            # Body composition fields
            "body_fat_percentage": profile.body_fat_percentage,
            "muscle_mass": profile.muscle_mass,
            "waist_circumference": profile.waist_circumference,
            "hip_circumference": profile.hip_circumference,
            "neck_circumference": profile.neck_circumference,
            # Calculated values
            "bmi": profile.calculate_bmi(),
            "lean_body_mass": profile.calculate_lean_body_mass(),
            "waist_to_hip_ratio": profile.calculate_waist_to_hip_ratio(),
            "created_at": profile.created_at,
            "updated_at": profile.updated_at,
        }
        return cls(**data)
