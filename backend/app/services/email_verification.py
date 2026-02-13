import secrets
import hashlib
from datetime import datetime, timedelta
from typing import Optional
from sqlalchemy.orm import Session
from app.models.user import User, AuthProvider
from app.models.email_verification_token import EmailVerificationToken
from app.core.security import get_password_hash

# Token valid for 24 hours
TOKEN_EXPIRY_HOURS = 24


def generate_verification_token() -> str:
    """Generate a secure random token."""
    return secrets.token_urlsafe(32)


def hash_token(token: str) -> str:
    """Hash a token for storage."""
    return hashlib.sha256(token.encode()).hexdigest()


class EmailVerificationService:
    def __init__(self, db: Session):
        self.db = db

    def email_exists(self, email: str) -> bool:
        """Check if email already exists in users table."""
        user = self.db.query(User).filter(User.email == email).first()
        return user is not None

    def create_verification_token(
        self, email: str, name: str, password: str
    ) -> str:
        """
        Create a verification token for a new user registration.
        Returns the raw token (to be sent in email).
        """
        # Delete any existing pending verification for this email
        self.db.query(EmailVerificationToken).filter(
            EmailVerificationToken.email == email,
            EmailVerificationToken.verified_at.is_(None)
        ).delete()

        # Generate new token
        raw_token = generate_verification_token()
        token_hash = hash_token(raw_token)

        # Hash the password for storage
        password_hash = get_password_hash(password)

        # Create verification record
        verification_token = EmailVerificationToken(
            email=email,
            name=name,
            password_hash=password_hash,
            token_hash=token_hash,
            expires_at=datetime.utcnow() + timedelta(hours=TOKEN_EXPIRY_HOURS),
        )
        self.db.add(verification_token)
        self.db.commit()

        return raw_token

    def verify_token(self, token: str) -> Optional[EmailVerificationToken]:
        """
        Verify a token and return the token record if valid.
        Returns None if token is invalid, expired, or already used.
        """
        token_hash = hash_token(token)

        verification_token = self.db.query(EmailVerificationToken).filter(
            EmailVerificationToken.token_hash == token_hash
        ).first()

        if not verification_token:
            return None

        if verification_token.is_expired:
            return None

        if verification_token.is_verified:
            return None

        return verification_token

    def complete_registration(self, token: str) -> Optional[User]:
        """
        Complete registration using a valid verification token.
        Returns the created User if successful, None otherwise.
        """
        verification_token = self.verify_token(token)
        if not verification_token:
            return None

        # Check if email was registered in the meantime
        if self.email_exists(verification_token.email):
            return None

        # Create the user
        user = User(
            email=verification_token.email,
            name=verification_token.name,
            password_hash=verification_token.password_hash,
            auth_provider=AuthProvider.EMAIL,
            is_email_verified=True,
        )
        self.db.add(user)

        # Mark token as verified
        verification_token.verified_at = datetime.utcnow()

        self.db.commit()
        self.db.refresh(user)

        return user
