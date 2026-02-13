import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, Float, DateTime, ForeignKey, JSON
from sqlalchemy.dialects.mysql import CHAR
from sqlalchemy.orm import relationship
from app.db.base import Base


class UserNutritionTargets(Base):
    __tablename__ = "user_nutrition_targets"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(CHAR(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)

    # Calorie target
    calories = Column(Integer, nullable=True)

    # Macro percentages (must sum to 100)
    carb_percent = Column(Integer, nullable=True, default=40)
    protein_percent = Column(Integer, nullable=True, default=30)
    fat_percent = Column(Integer, nullable=True, default=30)
    macro_preset = Column(String(50), nullable=True, default="balanced")

    # Additional targets
    fiber = Column(Integer, nullable=True, default=25)
    water = Column(Float, nullable=True, default=2.0)

    # Meal distribution
    meals_per_day = Column(Integer, nullable=True, default=4)
    meal_distribution = Column(JSON, nullable=True)

    # Relationships
    user = relationship("User", back_populates="nutrition_targets")

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )

    def __repr__(self):
        return f"<UserNutritionTargets user_id={self.user_id} calories={self.calories}>"
