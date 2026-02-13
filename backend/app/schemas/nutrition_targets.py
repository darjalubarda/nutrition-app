from pydantic import BaseModel, Field, field_validator
from typing import Optional, List
from datetime import datetime


class MealDistributionItem(BaseModel):
    """Schema for a single meal in the distribution."""
    id: str
    label: str
    percentage: int = Field(ge=0, le=100)


class NutritionTargetsBase(BaseModel):
    """Base schema for nutrition targets."""
    calories: Optional[int] = Field(None, ge=1000, le=10000, description="Daily calorie target")
    carb_percent: Optional[int] = Field(None, ge=0, le=100, description="Carb percentage")
    protein_percent: Optional[int] = Field(None, ge=0, le=100, description="Protein percentage")
    fat_percent: Optional[int] = Field(None, ge=0, le=100, description="Fat percentage")
    macro_preset: Optional[str] = Field(None, max_length=50, description="Macro preset name")
    fiber: Optional[int] = Field(None, ge=0, le=200, description="Daily fiber target in grams")
    water: Optional[float] = Field(None, ge=0, le=20, description="Daily water target in liters")
    meals_per_day: Optional[int] = Field(None, ge=1, le=10, description="Number of meals per day")
    meal_distribution: Optional[List[MealDistributionItem]] = Field(None, description="Meal distribution percentages")

    @field_validator('carb_percent', 'protein_percent', 'fat_percent')
    @classmethod
    def validate_macro_range(cls, v):
        if v is not None and (v < 0 or v > 100):
            raise ValueError('Macro percentage must be between 0 and 100')
        return v


class NutritionTargetsUpdate(NutritionTargetsBase):
    """Schema for updating nutrition targets."""
    pass


class NutritionTargetsResponse(NutritionTargetsBase):
    """Schema for nutrition targets response."""
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
