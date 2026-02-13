import secrets
import hashlib
from datetime import datetime, timedelta
from typing import Optional
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.password_reset_token import PasswordResetToken
from app.core.security import get_password_hash

# Token valid for 15 minutes
TOKEN_EXPIRY_MINUTES = 15


def generate_reset_token() -> str:
    """Generate a secure random token."""
    return secrets.token_urlsafe(32)


def hash_token(token: str) -> str:
    """Hash a token for storage."""
    return hashlib.sha256(token.encode()).hexdigest()


class PasswordResetService:
    def __init__(self, db: Session):
        self.db = db

    def create_reset_token(self, user: User) -> str:
        """
        Create a password reset token for a user.
        Returns the raw token (to be sent in email).
        """
        # Invalidate any existing tokens for this user
        self.db.query(PasswordResetToken).filter(
            PasswordResetToken.user_id == user.id,
            PasswordResetToken.used_at.is_(None)
        ).delete()

        # Generate new token
        raw_token = generate_reset_token()
        token_hash = hash_token(raw_token)

        # Create token record
        reset_token = PasswordResetToken(
            user_id=user.id,
            token_hash=token_hash,
            expires_at=datetime.utcnow() + timedelta(minutes=TOKEN_EXPIRY_MINUTES),
        )
        self.db.add(reset_token)
        self.db.commit()

        return raw_token

    def verify_token(self, token: str) -> Optional[PasswordResetToken]:
        """
        Verify a reset token and return the token record if valid.
        Returns None if token is invalid, expired, or already used.
        """
        token_hash = hash_token(token)

        reset_token = self.db.query(PasswordResetToken).filter(
            PasswordResetToken.token_hash == token_hash
        ).first()

        if not reset_token:
            return None

        if reset_token.is_expired:
            return None

        if reset_token.is_used:
            return None

        return reset_token

    def reset_password(self, token: str, new_password: str) -> bool:
        """
        Reset user's password using a valid token.
        Returns True if successful, False otherwise.
        """
        reset_token = self.verify_token(token)
        if not reset_token:
            return False

        # Get user and update password
        user = self.db.query(User).filter(User.id == reset_token.user_id).first()
        if not user:
            return False

        # Update password
        user.password_hash = get_password_hash(new_password)

        # Mark token as used
        reset_token.used_at = datetime.utcnow()

        self.db.commit()
        return True

    def get_user_by_token(self, token: str) -> Optional[User]:
        """Get the user associated with a reset token."""
        reset_token = self.verify_token(token)
        if not reset_token:
            return None

        return self.db.query(User).filter(User.id == reset_token.user_id).first()
