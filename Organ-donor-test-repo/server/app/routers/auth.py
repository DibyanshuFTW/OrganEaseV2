"""Authentication routes: register, login, and current user inspection."""

import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Donor, Recipient, User
from app.schemas import LoginRequest, RegisterRequest, TokenResponse, UserOut
from app.security import create_access_token, get_current_user, hash_password, verify_password
from app.serializers import append_audit_log

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


def _generate_record_id(prefix: str) -> str:
    return f"{prefix}-{uuid.uuid4().hex[:6].upper()}"


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)) -> TokenResponse:
    """Register a new user account and provision a linked donor/recipient profile when applicable."""
    normalized_email = payload.email.strip().lower()
    existing = db.scalar(select(User).where(User.email == normalized_email))
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email address already exists.",
        )

    user = User(
        email=normalized_email,
        full_name=payload.full_name.strip(),
        password_hash=hash_password(payload.password),
        role=payload.role,
    )
    db.add(user)
    db.flush()

    if payload.role == "donor":
        donor = Donor(
            id=_generate_record_id("DON"),
            user_id=user.id,
            name=user.full_name,
            blood_group=payload.blood_group,
            organs_pledged=payload.organs_pledged or ["Kidney"],
            location=payload.location or "New Delhi, Delhi",
            donor_consent_verified=False,
        )
        db.add(donor)
    elif payload.role == "recipient":
        recipient = Recipient(
            id=_generate_record_id("REC-2026"),
            user_id=user.id,
            name=user.full_name,
            blood_group=payload.blood_group,
            organ_needed=payload.organ_needed or "Kidney",
            hospital=payload.hospital or "AIIMS New Delhi",
            location=payload.location or "New Delhi, Delhi",
        )
        db.add(recipient)

    append_audit_log(
        db,
        action="USER_REGISTERED",
        actor=f"{user.full_name} ({user.role})",
        actor_user_id=user.id,
        details=f"Registered new {user.role} account ({user.email}).",
    )
    db.commit()
    db.refresh(user)

    token = create_access_token(user)
    return TokenResponse(access_token=token, user=UserOut.model_validate(user))


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    """Authenticate by email and password and return a signed Bearer JWT."""
    normalized_email = payload.email.strip().lower()
    user = db.scalar(select(User).where(User.email == normalized_email))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is disabled.",
        )

    token = create_access_token(user)
    return TokenResponse(access_token=token, user=UserOut.model_validate(user))


@router.get("/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user)) -> UserOut:
    """Return the authenticated user's profile."""
    return UserOut.model_validate(current_user)
