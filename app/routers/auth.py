# from fastapi import APIRouter, Depends, HTTPException, status
# from fastapi.security import OAuth2PasswordRequestForm
# from sqlalchemy.orm import Session

# from app.database import get_db
# from app import models, schemas
# from app.security import (
#     hash_password, verify_password, create_access_token,
#     create_verification_token, decode_verification_token,
# )
# from app.email_utils import send_verification_email

# router = APIRouter(prefix="/auth", tags=["auth"])


# @router.post("/register", response_model=schemas.UserOut, status_code=status.HTTP_201_CREATED)
# def register(payload: schemas.UserCreate, db: Session = Depends(get_db)):
#     existing = db.query(models.User).filter(models.User.email == payload.email).first()
#     if existing:
#         raise HTTPException(status_code=400, detail="Email already registered")

#     user = models.User(
#         email=payload.email,
#         hashed_password=hash_password(payload.password),
#         is_verified=False,
#     )
#     db.add(user)
#     db.commit()
#     db.refresh(user)

#     token = create_verification_token(user.email)
#     send_verification_email(user.email, token)

#     return user


# @router.post("/login", response_model=schemas.Token)
# def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
#     user = db.query(models.User).filter(models.User.email == form_data.username).first()

#     if not user or not verify_password(form_data.password, user.hashed_password):
#         raise HTTPException(
#             status_code=status.HTTP_401_UNAUTHORIZED,
#             detail="Incorrect email or password",
#             headers={"WWW-Authenticate": "Bearer"},
#         )

#     if not user.is_verified:
#         raise HTTPException(
#             status_code=status.HTTP_403_FORBIDDEN,
#             detail="Please verify your email before logging in. Check your inbox for the verification link.",
#         )

#     access_token = create_access_token(subject=user.email)
#     return schemas.Token(access_token=access_token)


# @router.get("/verify-email")
# def verify_email(token: str, db: Session = Depends(get_db)):
#     email = decode_verification_token(token)
#     if not email:
#         raise HTTPException(status_code=400, detail="Invalid or expired verification link")

#     user = db.query(models.User).filter(models.User.email == email).first()
#     if not user:
#         raise HTTPException(status_code=404, detail="User not found")

#     user.is_verified = True
#     db.commit()
#     return {"message": "Email verified successfully. You can now log in."}


# @router.post("/resend-verification")
# def resend_verification(payload: schemas.UserCreate, db: Session = Depends(get_db)):
#     # Reuses UserCreate schema but only needs email; password is ignored here.
#     user = db.query(models.User).filter(models.User.email == payload.email).first()
#     if not user:
#         raise HTTPException(status_code=404, detail="No account with this email")
#     if user.is_verified:
#         raise HTTPException(status_code=400, detail="Email already verified")

#     token = create_verification_token(user.email)
#     send_verification_email(user.email, token)
#     return {"message": "Verification email resent"}
















from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.security import hash_password, verify_password, create_access_token, generate_verification_code
from app.email_utils import send_verification_code_email, send_password_reset_email

router = APIRouter(prefix="/auth", tags=["auth"])

CODE_EXPIRY_MINUTES = 10

RESEND_COOLDOWN_SECONDS = 60


# @router.post("/register", response_model=schemas.UserOut, status_code=status.HTTP_201_CREATED)
# def register(payload: schemas.UserCreate, db: Session = Depends(get_db)):
#     existing = db.query(models.User).filter(models.User.email == payload.email).first()
#     if existing:
#         raise HTTPException(status_code=400, detail="Email already registered")

#     code = generate_verification_code()
#     user = models.User(
#         email=payload.email,
#         hashed_password=hash_password(payload.password),
#         is_verified=False,
#         verification_code=code,
#         verification_code_expires_at=datetime.now(timezone.utc) + timedelta(minutes=CODE_EXPIRY_MINUTES),
#         last_code_sent_at=datetime.now(timezone.utc),
#     )
#     db.add(user)
#     db.commit()
#     db.refresh(user)

#     send_verification_code_email(user.email, code)

#     return user



@router.post("/register", response_model=schemas.UserOut, status_code=status.HTTP_201_CREATED)
def register(payload: schemas.UserCreate, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == payload.email).first()

    if existing:
        if existing.is_verified:
            raise HTTPException(status_code=400, detail="Email already registered")

        # Unverified account from an abandoned signup — resume it instead of
        # blocking. Update the password (they may have mistyped it originally)
        # and send a fresh code.
        code = generate_verification_code()
        existing.hashed_password = hash_password(payload.password)
        existing.verification_code = code
        existing.verification_code_expires_at = datetime.now(timezone.utc) + timedelta(minutes=CODE_EXPIRY_MINUTES)
        existing.last_code_sent_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(existing)

        # send_verification_code_email(existing.email, code)
    
        try:
            send_verification_code_email(existing.email, code)
        except Exception as e:
            print(f"Warning: could not send verification email to {existing.email}: {e}")

        return existing


    code = generate_verification_code()
    user = models.User(
        email=payload.email,
        hashed_password=hash_password(payload.password),
        is_verified=False,
        verification_code=code,
        verification_code_expires_at=datetime.now(timezone.utc) + timedelta(minutes=CODE_EXPIRY_MINUTES),
        last_code_sent_at=datetime.now(timezone.utc),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    send_verification_code_email(user.email, code)

    return user




@router.post("/verify-code")
def verify_code(payload: schemas.VerifyCodeIn, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == payload.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="No account with this email")

    if user.is_verified:
        raise HTTPException(status_code=400, detail="Email already verified")

    if not user.verification_code or user.verification_code != payload.code:
        raise HTTPException(status_code=400, detail="Incorrect code")

    expires_at = user.verification_code_expires_at
    if expires_at and expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    if not expires_at or expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Code expired — request a new one")

    user.is_verified = True
    user.verification_code = None
    user.verification_code_expires_at = None
    db.commit()

    return {"message": "Email verified successfully"}


# @router.post("/resend-code")
# def resend_code(payload: schemas.ResendCodeIn, db: Session = Depends(get_db)):
#     user = db.query(models.User).filter(models.User.email == payload.email).first()
#     if not user:
#         raise HTTPException(status_code=404, detail="No account with this email")
#     if user.is_verified:
#         raise HTTPException(status_code=400, detail="Email already verified")

#     code = generate_verification_code()
#     user.verification_code = code
#     user.verification_code_expires_at = datetime.now(timezone.utc) + timedelta(minutes=CODE_EXPIRY_MINUTES)
#     db.commit()

#     send_verification_code_email(user.email, code)
#     return {"message": "Verification code resent"}


@router.post("/resend-code")
def resend_code(payload: schemas.ResendCodeIn, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == payload.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="No account with this email")
    if user.is_verified:
        raise HTTPException(status_code=400, detail="Email already verified")

    if user.last_code_sent_at:
        last_sent = user.last_code_sent_at
        if last_sent.tzinfo is None:
            last_sent = last_sent.replace(tzinfo=timezone.utc)
        seconds_since = (datetime.now(timezone.utc) - last_sent).total_seconds()
        if seconds_since < RESEND_COOLDOWN_SECONDS:
            wait = int(RESEND_COOLDOWN_SECONDS - seconds_since)
            raise HTTPException(status_code=429, detail=f"Please wait {wait}s before requesting another code")

    code = generate_verification_code()
    user.verification_code = code
    user.verification_code_expires_at = datetime.now(timezone.utc) + timedelta(minutes=CODE_EXPIRY_MINUTES)
    user.last_code_sent_at = datetime.now(timezone.utc)
    db.commit()

    # send_verification_code_email(user.email, code)

    try:
        send_verification_code_email(user.email, code)
    except Exception as e:
        print(f"Warning: could not send verification email to {user.email}: {e}")

    return {"message": "Verification code resent"}


@router.post("/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()

    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Please verify your email before logging in.",
        )

    access_token = create_access_token(subject=user.email)
    return schemas.Token(access_token=access_token)




@router.post("/forgot-password")
def forgot_password(payload: schemas.ForgotPasswordIn, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == payload.email).first()

    # Don't reveal whether an email exists — same response either way.
    if not user or not user.hashed_password:
        return {"message": "If that email exists, a reset code has been sent."}

    if user.reset_code_last_sent_at:
        last_sent = user.reset_code_last_sent_at
        if last_sent.tzinfo is None:
            last_sent = last_sent.replace(tzinfo=timezone.utc)
        seconds_since = (datetime.now(timezone.utc) - last_sent).total_seconds()
        if seconds_since < RESEND_COOLDOWN_SECONDS:
            wait = int(RESEND_COOLDOWN_SECONDS - seconds_since)
            raise HTTPException(status_code=429, detail=f"Please wait {wait}s before requesting another code")

    code = generate_verification_code()
    user.reset_code = code
    user.reset_code_expires_at = datetime.now(timezone.utc) + timedelta(minutes=CODE_EXPIRY_MINUTES)
    user.reset_code_last_sent_at = datetime.now(timezone.utc)
    db.commit()

    try:
        send_password_reset_email(user.email, code)
    except Exception as e:
        print(f"Warning: could not send reset email to {user.email}: {e}")

    return {"message": "If that email exists, a reset code has been sent."}


@router.post("/reset-password")
def reset_password(payload: schemas.ResetPasswordIn, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == payload.email).first()
    if not user:
        raise HTTPException(status_code=400, detail="Invalid code")

    if not user.reset_code or user.reset_code != payload.code:
        raise HTTPException(status_code=400, detail="Incorrect code")

    expires_at = user.reset_code_expires_at
    if expires_at and expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    if not expires_at or expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Code expired — request a new one")

    user.hashed_password = hash_password(payload.new_password)
    user.reset_code = None
    user.reset_code_expires_at = None
    db.commit()

    return {"message": "Password reset successfully. You can now log in."}