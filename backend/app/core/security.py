from datetime import datetime, timedelta
from typing import Optional
import hashlib
import secrets
from jose import JWTError, jwt
from app.core.config import settings

# Token types
ACCESS_TOKEN_TYPE = "access"
REFRESH_TOKEN_TYPE = "refresh"

# Number of PBKDF2 iterations (OWASP recommends 600,000 for SHA256)
PBKDF2_ITERATIONS = 600000


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash."""
    try:
        # Hash format: algorithm$iterations$salt$hash
        parts = hashed_password.split('$')
        if len(parts) != 4:
            return False
        algorithm, iterations, salt, stored_hash = parts

        # Recreate hash with same salt
        new_hash = hashlib.pbkdf2_hmac(
            'sha256',
            plain_password.encode('utf-8'),
            salt.encode('utf-8'),
            int(iterations)
        ).hex()

        # Use constant-time comparison to prevent timing attacks
        return secrets.compare_digest(new_hash, stored_hash)
    except Exception:
        return False


def get_password_hash(password: str) -> str:
    """Hash a password using PBKDF2-SHA256."""
    salt = secrets.token_hex(16)
    hash_value = hashlib.pbkdf2_hmac(
        'sha256',
        password.encode('utf-8'),
        salt.encode('utf-8'),
        PBKDF2_ITERATIONS
    ).hex()

    # Store as: algorithm$iterations$salt$hash
    return f"pbkdf2_sha256${PBKDF2_ITERATIONS}${salt}${hash_value}"


def create_access_token(
    user_id: str,
    expires_delta: Optional[timedelta] = None
) -> str:
    """Create a short-lived access token."""
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)  # 15 min default

    to_encode = {
        "sub": user_id,
        "type": ACCESS_TOKEN_TYPE,
        "exp": expire,
        "iat": datetime.utcnow(),
    }
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def create_refresh_token(
    user_id: str,
    remember_me: bool = False
) -> str:
    """Create a longer-lived refresh token."""
    # 30 days if remember_me, otherwise 7 days
    days = 30 if remember_me else 7
    expire = datetime.utcnow() + timedelta(days=days)

    to_encode = {
        "sub": user_id,
        "type": REFRESH_TOKEN_TYPE,
        "exp": expire,
        "iat": datetime.utcnow(),
    }
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def decode_token(token: str) -> Optional[dict]:
    """Decode and validate a JWT token."""
    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM]
        )
        return payload
    except JWTError:
        return None


def verify_access_token(token: str) -> Optional[str]:
    """Verify an access token and return the user_id."""
    payload = decode_token(token)
    if payload is None:
        return None
    if payload.get("type") != ACCESS_TOKEN_TYPE:
        return None
    return payload.get("sub")


def verify_refresh_token(token: str) -> Optional[str]:
    """Verify a refresh token and return the user_id."""
    payload = decode_token(token)
    if payload is None:
        return None
    if payload.get("type") != REFRESH_TOKEN_TYPE:
        return None
    return payload.get("sub")
