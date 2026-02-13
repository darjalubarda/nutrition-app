import resend
from app.core.config import settings


def send_email(to: str, subject: str, html: str) -> bool:
    """
    Send an email using Resend.
    Returns True if sent successfully, False otherwise.
    Falls back to console logging if email is disabled.
    """
    if not settings.EMAIL_ENABLED or not settings.RESEND_API_KEY:
        # Development mode - log to console
        print("\n" + "=" * 60)
        print(f"EMAIL (console mode - EMAIL_ENABLED=false)")
        print("=" * 60)
        print(f"To: {to}")
        print(f"Subject: {subject}")
        print("-" * 60)
        print(html)
        print("=" * 60 + "\n")
        return True

    try:
        resend.api_key = settings.RESEND_API_KEY

        params = {
            "from": settings.EMAIL_FROM,
            "to": [to],
            "subject": subject,
            "html": html,
        }

        response = resend.Emails.send(params)
        print(f"Email sent successfully to {to}, id: {response.get('id', 'unknown')}")
        return True
    except Exception as e:
        print(f"Failed to send email to {to}: {str(e)}")
        return False


def send_password_reset_email(email: str, token: str) -> bool:
    """Send password reset email with reset link."""
    reset_url = f"{settings.FRONTEND_URL}/reset-password?token={token}"

    subject = "Reset Your Password - Nutrition Tracker"

    html = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2563eb;">Reset Your Password</h2>

        <p>Hello,</p>

        <p>You requested to reset your password. Click the button below to create a new password:</p>

        <div style="text-align: center; margin: 30px 0;">
            <a href="{reset_url}"
               style="background-color: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
                Change Password
            </a>
        </div>

        <p style="color: #666; font-size: 14px;">
            Or copy and paste this link into your browser:<br>
            <a href="{reset_url}" style="color: #2563eb;">{reset_url}</a>
        </p>

        <p style="color: #dc2626; font-weight: bold;">
            This link will expire in 15 minutes.
        </p>

        <p style="color: #666; font-size: 14px;">
            If you didn't request this password reset, please ignore this email. Your password will remain unchanged.
        </p>

        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">

        <p style="color: #999; font-size: 12px;">
            Best regards,<br>
            Nutrition Tracker Team
        </p>
    </body>
    </html>
    """

    return send_email(email, subject, html)


def send_verification_email(email: str, name: str, token: str) -> bool:
    """Send email verification link for new account."""
    verify_url = f"{settings.FRONTEND_URL}/verify-email?token={token}"

    subject = "Verify Your Email - Nutrition Tracker"

    html = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2563eb;">Welcome to Nutrition Tracker!</h2>

        <p>Hello {name},</p>

        <p>Thank you for signing up! Please verify your email address by clicking the button below:</p>

        <div style="text-align: center; margin: 30px 0;">
            <a href="{verify_url}"
               style="background-color: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
                Verify Email
            </a>
        </div>

        <p style="color: #666; font-size: 14px;">
            Or copy and paste this link into your browser:<br>
            <a href="{verify_url}" style="color: #2563eb;">{verify_url}</a>
        </p>

        <p style="color: #dc2626; font-weight: bold;">
            This link will expire in 24 hours.
        </p>

        <p style="color: #666; font-size: 14px;">
            If you didn't create an account, please ignore this email.
        </p>

        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">

        <p style="color: #999; font-size: 12px;">
            Best regards,<br>
            Nutrition Tracker Team
        </p>
    </body>
    </html>
    """

    return send_email(email, subject, html)
