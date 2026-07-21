# import resend
# from app.config import settings

# FRONTEND_URL = "http://localhost:5173"  # update if your Vite port differs

# resend.api_key = settings.RESEND_API_KEY


# def send_verification_email(to_email: str, token: str):
#     verify_link = f"{FRONTEND_URL}/verify-email?token={token}"

#     if not settings.RESEND_API_KEY:
#         # Dev fallback — no API key configured yet, just log the link.
#         print(f"\n[DEV] Verification link for {to_email}:\n{verify_link}\n")
#         return

#     resend.Emails.send({
#         "from": "AI Video Assistant <onboarding@resend.dev>",
#         "to": [to_email],
#         "subject": "Verify your email — AI Video Assistant",
#         "html": f"""
#             <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
#                 <h2>Welcome to AI Video Assistant</h2>
#                 <p>Please verify your email to activate your account.</p>
#                 <p style="margin: 24px 0;">
#                     <a href="{verify_link}"
#                        style="background:#4f8ef7;color:#fff;padding:12px 24px;
#                               border-radius:6px;text-decoration:none;">
#                         Verify Email
#                     </a>
#                 </p>
#                 <p style="color:#888;font-size:13px;">
#                     This link expires in 24 hours. If you didn't create this account, ignore this email.
#                 </p>
#             </div>
#         """,
#     })







import resend
from app.config import settings

resend.api_key = settings.RESEND_API_KEY


def send_verification_code_email(to_email: str, code: str):
    if not settings.RESEND_API_KEY:
        print(f"\n[DEV] Verification code for {to_email}: {code}\n")
        return

    try:
        resend.Emails.send({
            "from": "RecapAI <onboarding@resend.dev>",
            "to": [to_email],
            "subject": "Your verification code — RecapAI",
            "html": f"""
                <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
                    <h2>Verify your email</h2>
                    <p>Enter this code in the app to activate your account:</p>
                    <p style="font-size: 32px; font-weight: 700; letter-spacing: 6px;
                              margin: 24px 0; color: #1f6f65;">
                        {code}
                    </p>
                    <p style="color:#888;font-size:13px;">
                        This code expires in 10 minutes. If you didn't request this, ignore this email.
                    </p>
                </div>
            """,
        })
    except Exception as e:
        # Resend's free tier only delivers to the account's own signup email.
        # Fall back to logging so local testing still works for other addresses.
        print(f"\n[DEV FALLBACK] Could not send real email to {to_email} ({e})")
        print(f"[DEV FALLBACK] Verification code for {to_email}: {code}\n")


def send_password_reset_email(to_email: str, code: str):
    if not settings.RESEND_API_KEY:
        print(f"\n[DEV] Password reset code for {to_email}: {code}\n")
        return

    try:
        resend.Emails.send({
            "from": "RecapAI <onboarding@resend.dev>",
            "to": [to_email],
            "subject": "Reset your password — RecapAI",
            "html": f"""
                <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
                    <h2>Reset your password</h2>
                    <p>Enter this code in the app to set a new password:</p>
                    <p style="font-size: 32px; font-weight: 700; letter-spacing: 6px;
                              margin: 24px 0; color: #1f6f65;">
                        {code}
                    </p>
                    <p style="color:#888;font-size:13px;">
                        This code expires in 10 minutes. If you didn't request this, ignore this email.
                    </p>
                </div>
            """,
        })
    except Exception as e:
        print(f"\n[DEV FALLBACK] Could not send reset email to {to_email} ({e})")
        print(f"[DEV FALLBACK] Password reset code for {to_email}: {code}\n")