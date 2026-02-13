import re
from datetime import datetime, date
from typing import Optional
from pydantic import BaseModel, EmailStr, field_validator
from app.models.user import AuthProvider, Gender


# Password validation regex
PASSWORD_PATTERN = re.compile(
    r"^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?\":{}|<>]).{8,}$"
)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    remember_me: bool = False


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class RefreshTokenRequest(BaseModel):
    refresh_token: str


class AccessTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserResponse(BaseModel):
    id: str
    email: str
    name: Optional[str] = None
    surname: Optional[str] = None
    date_of_birth: Optional[date] = None
    city: Optional[str] = None
    gender: Optional[Gender] = None
    is_email_verified: bool
    auth_provider: AuthProvider
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class UserUpdateRequest(BaseModel):
    name: Optional[str] = None
    surname: Optional[str] = None
    date_of_birth: Optional[date] = None
    city: Optional[str] = None
    gender: Optional[Gender] = None


class LoginResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse


class PasswordValidationMixin:
    """Mixin for password validation rules."""

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters long")
        if not re.search(r"[A-Z]", v):
            raise ValueError("Password must contain at least one uppercase letter")
        if not re.search(r"[!@#$%^&*(),.?\":{}|<>]", v):
            raise ValueError("Password must contain at least one special character")
        return v


class RegisterRequest(BaseModel, PasswordValidationMixin):
    name: str
    email: EmailStr
    password: str
    remember_me: bool = False


class MessageResponse(BaseModel):
    message: str
    success: bool = True


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel, PasswordValidationMixin):
    token: str
    password: str


class VerifyTokenRequest(BaseModel):
    token: str


class ChangePasswordRequest(BaseModel, PasswordValidationMixin):
    current_password: str
    password: str  # new password — validated by PasswordValidationMixin
