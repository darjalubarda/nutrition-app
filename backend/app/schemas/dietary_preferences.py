from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel
from enum import Enum


class DietTypeEnum(str, Enum):
    omnivore = "omnivore"
    vegetarian = "vegetarian"
    vegan = "vegan"
    pescatarian = "pescatarian"
    keto = "keto"
    paleo = "paleo"
    mediterranean = "mediterranean"
    low_carb = "low_carb"
    custom = "custom"


class DietaryPreferencesBase(BaseModel):
    diet_type: DietTypeEnum = DietTypeEnum.omnivore
    allergies: Optional[List[str]] = None
    custom_allergies: Optional[List[str]] = None
    dislikes: Optional[List[str]] = None


class DietaryPreferencesCreate(DietaryPreferencesBase):
    pass


class DietaryPreferencesUpdate(BaseModel):
    diet_type: Optional[DietTypeEnum] = None
    allergies: Optional[List[str]] = None
    custom_allergies: Optional[List[str]] = None
    dislikes: Optional[List[str]] = None


class DietaryPreferencesResponse(DietaryPreferencesBase):
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
