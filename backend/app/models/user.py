import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime, Date, Enum as SQLEnum
from sqlalchemy.dialects.mysql import CHAR
from sqlalchemy.orm import relationship
from app.db.base import Base
import enum


class AuthProvider(str, enum.Enum):
    EMAIL = "email"
    GOOGLE = "google"
    APPLE = "apple"


class Gender(str, enum.Enum):
    male = "male"
    female = "female"


class User(Base):
    __tablename__ = "users"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String(255), unique=True, nullable=False, index=True)
    name = Column(String(255), nullable=True)  # User's first name
    surname = Column(String(255), nullable=True)  # User's last name
    date_of_birth = Column(Date, nullable=True)  # User's date of birth
    city = Column(String(255), nullable=True)  # User's city
    gender = Column(SQLEnum(Gender), nullable=True)  # User's gender for BMR calculation
    password_hash = Column(String(255), nullable=True)  # Nullable for OAuth users
    is_email_verified = Column(Boolean, default=False, nullable=False)
    auth_provider = Column(
        SQLEnum(AuthProvider),
        default=AuthProvider.EMAIL,
        nullable=False
    )
    oauth_provider_id = Column(String(255), nullable=True)  # For Google/Apple user IDs

    # Relationships
    health_profile = relationship("UserHealthProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    dietary_preferences = relationship("UserDietaryPreferences", back_populates="user", uselist=False, cascade="all, delete-orphan")
    nutrition_targets = relationship("UserNutritionTargets", back_populates="user", uselist=False, cascade="all, delete-orphan")
    settings = relationship("UserSettings", back_populates="user", uselist=False, cascade="all, delete-orphan")

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )

    def __repr__(self):
        return f"<User {self.email}>"
