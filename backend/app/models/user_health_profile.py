from sqlalchemy import Column, String, Float, Date, ForeignKey, Enum, DateTime, CHAR, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
import uuid

from app.db.base import Base


class FitnessGoal(str, enum.Enum):
    lose_weight = "lose_weight"
    maintain_weight = "maintain_weight"
    gain_muscle = "gain_muscle"
    improve_health = "improve_health"


class ActivityLevel(str, enum.Enum):
    sedentary = "sedentary"
    lightly_active = "lightly_active"
    moderately_active = "moderately_active"
    very_active = "very_active"
    athlete = "athlete"


class WeightUnit(str, enum.Enum):
    kg = "kg"
    lbs = "lbs"


class HeightUnit(str, enum.Enum):
    cm = "cm"
    ft = "ft"


class UserHealthProfile(Base):
    """Stores user's health goals and physical stats."""

    __tablename__ = "user_health_profiles"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(CHAR(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)

    # Physical stats
    height = Column(Float, nullable=True)
    height_unit = Column(Enum(HeightUnit), default=HeightUnit.cm, nullable=False)
    current_weight = Column(Float, nullable=True)
    target_weight = Column(Float, nullable=True)
    weight_unit = Column(Enum(WeightUnit), default=WeightUnit.kg, nullable=False)

    # Advanced body composition measurements
    body_fat_percentage = Column(Float, nullable=True)  # Body fat % (0-100)
    muscle_mass = Column(Float, nullable=True)  # Muscle mass in kg/lbs (same as weight_unit)
    waist_circumference = Column(Float, nullable=True)  # Waist in cm
    hip_circumference = Column(Float, nullable=True)  # Hip in cm
    neck_circumference = Column(Float, nullable=True)  # Neck in cm

    # Goals
    fitness_goals = Column(JSON, nullable=True)  # Array of fitness goal strings
    target_date = Column(Date, nullable=True)
    activity_level = Column(Enum(ActivityLevel), nullable=True)

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationship
    user = relationship("User", back_populates="health_profile")

    def calculate_bmi(self) -> float | None:
        """Calculate BMI from current weight and height."""
        if not self.height or not self.current_weight:
            return None

        # Convert to metric if needed
        height_m = self.height / 100 if self.height_unit == HeightUnit.cm else self.height * 0.3048
        weight_kg = self.current_weight if self.weight_unit == WeightUnit.kg else self.current_weight * 0.453592

        if height_m <= 0:
            return None

        return round(weight_kg / (height_m ** 2), 1)

    def calculate_lean_body_mass(self) -> float | None:
        """Calculate lean body mass from weight and body fat percentage."""
        if not self.current_weight or not self.body_fat_percentage:
            return None

        weight_kg = self.current_weight if self.weight_unit == WeightUnit.kg else self.current_weight * 0.453592
        lean_mass = weight_kg * (1 - self.body_fat_percentage / 100)
        return round(lean_mass, 1)

    def calculate_waist_to_hip_ratio(self) -> float | None:
        """Calculate waist-to-hip ratio."""
        if not self.waist_circumference or not self.hip_circumference:
            return None
        return round(self.waist_circumference / self.hip_circumference, 2)
