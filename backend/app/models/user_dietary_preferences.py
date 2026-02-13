import uuid
from datetime import datetime
import enum

from sqlalchemy import Column, String, DateTime, ForeignKey, Enum, JSON
from sqlalchemy.dialects.mysql import CHAR
from sqlalchemy.orm import relationship

from app.db.base import Base


class DietType(str, enum.Enum):
    omnivore = "omnivore"
    vegetarian = "vegetarian"
    vegan = "vegan"
    pescatarian = "pescatarian"
    keto = "keto"
    paleo = "paleo"
    mediterranean = "mediterranean"
    low_carb = "low_carb"
    custom = "custom"


class UserDietaryPreferences(Base):
    """Stores user's dietary preferences, allergies, and food dislikes."""

    __tablename__ = "user_dietary_preferences"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(
        CHAR(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True
    )

    # Diet type
    diet_type = Column(Enum(DietType), default=DietType.omnivore, nullable=False)

    # Allergies stored as JSON array (e.g., ["nuts", "dairy", "gluten"])
    allergies = Column(JSON, nullable=True)

    # Custom allergies stored as JSON array (user-added allergies)
    custom_allergies = Column(JSON, nullable=True)

    # Food dislikes stored as JSON array (e.g., ["Mushrooms", "Olives"])
    dislikes = Column(JSON, nullable=True)

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )

    # Relationship
    user = relationship("User", back_populates="dietary_preferences")
