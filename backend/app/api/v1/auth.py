from fastapi import APIRouter, Depends, HTTPException, status, Query, Header
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session
from urllib.parse import urlencode
from app.db.base import get_db
from app.schemas.auth import (
    LoginRequest,
    LoginResponse,
    RegisterRequest,
    RefreshTokenRequest,
    AccessTokenResponse,
    UserResponse,
    UserUpdateRequest,
    MessageResponse,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    VerifyTokenRequest,
    ChangePasswordRequest,
)
from app.services.auth import AuthService
from app.services.google_oauth import google_oauth_service
from app.services.password_reset import PasswordResetService
from app.services.email import send_password_reset_email, send_verification_email
from app.services.email_verification import EmailVerificationService
from app.core.security import verify_access_token, verify_refresh_token, create_access_token, verify_password, get_password_hash
from app.core.config import settings
from app.models.user import User, AuthProvider

router = APIRouter(prefix="/auth", tags=["Authentication"])


def get_current_user(
    token: str = Depends(lambda: None),  # Will be replaced by OAuth2 scheme
    db: Session = Depends(get_db),
) -> User:
    """Dependency to get the current authenticated user."""
    # This is a placeholder - in practice, extract token from Authorization header
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Not authenticated",
    )


def get_current_user_from_header(
    db: Session = Depends(get_db),
    authorization: str = None,
) -> User:
    """Extract user from Authorization header."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid authorization header",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = authorization.replace("Bearer ", "")
    user_id = verify_access_token(token)

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    auth_service = AuthService(db)
    user = auth_service.get_user_by_id(user_id)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return user


@router.post("/login", response_model=LoginResponse)
def login(request: LoginRequest, db: Session = Depends(get_db)):
    """
    Authenticate user with email and password.

    Returns access and refresh tokens on success.
    """
    auth_service = AuthService(db)
    user = auth_service.authenticate_user(request.email, request.password)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    tokens = auth_service.create_tokens(user, remember_me=request.remember_me)

    return LoginResponse(
        access_token=tokens["access_token"],
        refresh_token=tokens["refresh_token"],
        token_type=tokens["token_type"],
        user=UserResponse.model_validate(user),
    )


@router.post("/register", response_model=MessageResponse, status_code=status.HTTP_200_OK)
def register(request: RegisterRequest, db: Session = Depends(get_db)):
    """
    Register a new user with email and password.

    Sends a verification email. User must verify email before account is created.
    """
    auth_service = AuthService(db)
    verification_service = EmailVerificationService(db)

    # Check if email already exists
    existing_user = auth_service.get_user_by_email(request.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    # Create verification token (stores pending registration)
    token = verification_service.create_verification_token(
        email=request.email,
        name=request.name,
        password=request.password,
    )

    # Send verification email
    send_verification_email(request.email, request.name, token)

    return MessageResponse(
        message="Please check your email to verify your account. The link will expire in 24 hours.",
        success=True,
    )


@router.post("/logout", response_model=MessageResponse)
def logout():
    """
    Log out the current user.

    Note: With JWT, logout is handled client-side by removing the token.
    This endpoint exists for consistency and future token blacklisting.
    """
    return MessageResponse(message="Successfully logged out")


@router.get("/me", response_model=UserResponse)
def get_me(
    db: Session = Depends(get_db),
    authorization: str = Header(None),
):
    """
    Get the current authenticated user's information.
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid authorization header",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = authorization.replace("Bearer ", "")
    user_id = verify_access_token(token)

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    auth_service = AuthService(db)
    user = auth_service.get_user_by_id(user_id)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )

    return UserResponse.model_validate(user)


@router.put("/me", response_model=UserResponse)
def update_me(
    data: UserUpdateRequest,
    db: Session = Depends(get_db),
    authorization: str = Header(None),
):
    """
    Update the current authenticated user's profile.
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid authorization header",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = authorization.replace("Bearer ", "")
    user_id = verify_access_token(token)

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    auth_service = AuthService(db)
    user = auth_service.get_user_by_id(user_id)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )

    # Update fields
    if data.name is not None:
        user.name = data.name
    if data.surname is not None:
        user.surname = data.surname
    if data.date_of_birth is not None:
        user.date_of_birth = data.date_of_birth
    if data.city is not None:
        user.city = data.city
    if data.gender is not None:
        user.gender = data.gender

    db.commit()
    db.refresh(user)

    return UserResponse.model_validate(user)


@router.post("/refresh", response_model=AccessTokenResponse)
def refresh_token(request: RefreshTokenRequest, db: Session = Depends(get_db)):
    """
    Refresh an access token using a valid refresh token.
    """
    user_id = verify_refresh_token(request.refresh_token)

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token",
        )

    auth_service = AuthService(db)
    user = auth_service.get_user_by_id(user_id)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )

    new_access_token = create_access_token(user.id)

    return AccessTokenResponse(access_token=new_access_token)


# ============== Password Reset Endpoints ==============

@router.post("/forgot-password", response_model=MessageResponse)
def forgot_password(request: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """
    Request a password reset email.

    Always returns success to prevent email enumeration attacks.
    """
    auth_service = AuthService(db)
    user = auth_service.get_user_by_email(request.email)

    if user and user.password_hash:
        # Only send reset email for users with password (not OAuth-only users)
        reset_service = PasswordResetService(db)
        token = reset_service.create_reset_token(user)

        # Send email (logs to console in development)
        send_password_reset_email(user.email, token)

    # Always return success to prevent email enumeration
    return MessageResponse(
        message="If an account with that email exists, we've sent a password reset link. The link will expire in 15 minutes.",
        success=True,
    )


@router.post("/verify-reset-token", response_model=MessageResponse)
def verify_reset_token(request: VerifyTokenRequest, db: Session = Depends(get_db)):
    """
    Verify if a password reset token is valid.
    """
    reset_service = PasswordResetService(db)
    token_record = reset_service.verify_token(request.token)

    if not token_record:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset link. Please request a new one.",
        )

    return MessageResponse(message="Token is valid", success=True)


@router.post("/reset-password", response_model=MessageResponse)
def reset_password(request: ResetPasswordRequest, db: Session = Depends(get_db)):
    """
    Reset password using a valid reset token.
    """
    reset_service = PasswordResetService(db)

    # First verify the token
    token_record = reset_service.verify_token(request.token)
    if not token_record:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset link. Please request a new one.",
        )

    # Reset the password
    success = reset_service.reset_password(request.token, request.password)

    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to reset password. Please try again.",
        )

    return MessageResponse(
        message="Your password has been reset successfully. You can now log in with your new password.",
        success=True,
    )


# ============== Email Verification Endpoints ==============

@router.post("/verify-email", response_model=LoginResponse)
def verify_email(request: VerifyTokenRequest, db: Session = Depends(get_db)):
    """
    Verify email and complete registration.

    Returns access and refresh tokens on success.
    """
    verification_service = EmailVerificationService(db)

    # Complete registration
    user = verification_service.complete_registration(request.token)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification link. Please register again.",
        )

    # Create tokens
    auth_service = AuthService(db)
    tokens = auth_service.create_tokens(user, remember_me=True)

    return LoginResponse(
        access_token=tokens["access_token"],
        refresh_token=tokens["refresh_token"],
        token_type=tokens["token_type"],
        user=UserResponse.model_validate(user),
    )


@router.post("/resend-verification", response_model=MessageResponse)
def resend_verification(request: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """
    Resend verification email.

    Uses ForgotPasswordRequest since it only needs email.
    """
    auth_service = AuthService(db)
    verification_service = EmailVerificationService(db)

    # Check if email is already registered
    existing_user = auth_service.get_user_by_email(request.email)
    if existing_user:
        # Don't reveal that account exists
        return MessageResponse(
            message="If a pending registration exists for this email, we've sent a new verification link.",
            success=True,
        )

    # Check for existing pending verification
    from app.models.email_verification_token import EmailVerificationToken
    pending = db.query(EmailVerificationToken).filter(
        EmailVerificationToken.email == request.email,
        EmailVerificationToken.verified_at.is_(None)
    ).first()

    if pending:
        # Create new token with same data
        token = verification_service.create_verification_token(
            email=pending.email,
            name=pending.name,
            password="dummy",  # Will be replaced
        )
        # Fix: copy original password hash
        new_pending = db.query(EmailVerificationToken).filter(
            EmailVerificationToken.email == request.email,
            EmailVerificationToken.verified_at.is_(None)
        ).first()
        if new_pending and pending:
            new_pending.password_hash = pending.password_hash
            db.commit()

        send_verification_email(pending.email, pending.name, token)

    return MessageResponse(
        message="If a pending registration exists for this email, we've sent a new verification link.",
        success=True,
    )


# ============== Google OAuth Endpoints ==============

@router.get("/google")
def google_login():
    """
    Redirect user to Google OAuth consent screen.
    """
    if not settings.GOOGLE_CLIENT_ID:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="Google OAuth is not configured",
        )

    authorization_url = google_oauth_service.get_authorization_url()
    return RedirectResponse(url=authorization_url)


@router.get("/google/callback")
async def google_callback(
    code: str = Query(..., description="Authorization code from Google"),
    db: Session = Depends(get_db),
):
    """
    Handle Google OAuth callback.

    Exchanges the authorization code for tokens, gets user info,
    creates/finds user, and redirects to frontend with tokens.
    """
    try:
        # Authenticate with Google
        google_user = await google_oauth_service.authenticate(code)

        if not google_user.get("email"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Could not get email from Google",
            )

        # Get or create user
        auth_service = AuthService(db)
        user = auth_service.get_or_create_oauth_user(
            email=google_user["email"],
            auth_provider=AuthProvider.GOOGLE,
            oauth_provider_id=google_user["google_id"],
        )

        # Create tokens
        tokens = auth_service.create_tokens(user, remember_me=True)

        # Redirect to frontend with tokens in URL params
        # Frontend will extract tokens and store them
        params = urlencode({
            "access_token": tokens["access_token"],
            "refresh_token": tokens["refresh_token"],
            "token_type": tokens["token_type"],
        })

        return RedirectResponse(
            url=f"{settings.FRONTEND_URL}/auth/callback?{params}"
        )

    except Exception as e:
        # Redirect to frontend with error
        error_params = urlencode({"error": str(e)})
        return RedirectResponse(
            url=f"{settings.FRONTEND_URL}/auth/callback?{error_params}"
        )


@router.post("/change-password", response_model=MessageResponse)
def change_password(
    request: ChangePasswordRequest,
    db: Session = Depends(get_db),
    authorization: str = Header(None),
):
    """
    Change the current user's password.

    Verifies the current password before allowing the change.
    After success, the user should log in again with the new password.
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid authorization header",
        )

    token = authorization.replace("Bearer ", "")
    user_id = verify_access_token(token)
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        )

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    # Check if user has a password (OAuth users may not)
    if not user.password_hash:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot change password for OAuth accounts",
        )

    # Verify current password
    if not verify_password(request.current_password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect",
        )

    # Update password
    user.password_hash = get_password_hash(request.password)
    db.commit()

    return MessageResponse(message="Password changed successfully. Please log in again.")
