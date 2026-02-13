from typing import Optional
from sqlalchemy.orm import Session
from app.models.user import User, AuthProvider
from app.core.security import (
    verify_password,
    get_password_hash,
    create_access_token,
    create_refresh_token,
)


class AuthService:
    def __init__(self, db: Session):
        self.db = db

    def get_user_by_email(self, email: str) -> Optional[User]:
        """Get a user by email address."""
        return self.db.query(User).filter(User.email == email).first()

    def get_user_by_id(self, user_id: str) -> Optional[User]:
        """Get a user by ID."""
        return self.db.query(User).filter(User.id == user_id).first()

    def authenticate_user(self, email: str, password: str) -> Optional[User]:
        """Authenticate a user with email and password."""
        user = self.get_user_by_email(email)
        if not user:
            return None
        if not user.password_hash:
            # User signed up via OAuth, no password set
            return None
        if not verify_password(password, user.password_hash):
            return None
        return user

    def create_user(
        self,
        email: str,
        password: Optional[str] = None,
        name: Optional[str] = None,
        auth_provider: AuthProvider = AuthProvider.EMAIL,
        oauth_provider_id: Optional[str] = None,
        is_email_verified: bool = False,
    ) -> User:
        """Create a new user."""
        password_hash = get_password_hash(password) if password else None

        user = User(
            email=email,
            name=name,
            password_hash=password_hash,
            auth_provider=auth_provider,
            oauth_provider_id=oauth_provider_id,
            is_email_verified=is_email_verified,
        )
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user

    def create_tokens(self, user: User, remember_me: bool = False) -> dict:
        """Create access and refresh tokens for a user."""
        access_token = create_access_token(user.id)
        refresh_token = create_refresh_token(user.id, remember_me=remember_me)
        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
        }

    def get_or_create_oauth_user(
        self,
        email: str,
        auth_provider: AuthProvider,
        oauth_provider_id: str,
    ) -> User:
        """Get existing user or create new one for OAuth login."""
        user = self.get_user_by_email(email)
        if user:
            # Update OAuth info if needed
            if not user.oauth_provider_id:
                user.oauth_provider_id = oauth_provider_id
                user.auth_provider = auth_provider
                self.db.commit()
            return user

        # Create new OAuth user (email verified by provider)
        return self.create_user(
            email=email,
            auth_provider=auth_provider,
            oauth_provider_id=oauth_provider_id,
            is_email_verified=True,
        )
