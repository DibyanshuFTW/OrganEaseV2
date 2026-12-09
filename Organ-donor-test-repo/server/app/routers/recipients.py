"""Recipient waitlist endpoints."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Recipient, User
from app.schemas import RecipientOut, RecipientPriorityUpdate
from app.security import require_roles
from app.serializers import append_audit_log, recipient_to_out

router = APIRouter(prefix="/api/recipients", tags=["Recipients"])


@router.get("", response_model=list[RecipientOut])
def list_recipients(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("hospital_admin")),
) -> list[RecipientOut]:
    """List all waitlisted recipients (Hospital Admin only)."""
    recipients = db.scalars(select(Recipient).order_by(Recipient.id)).all()
    return [recipient_to_out(r) for r in recipients]


@router.get("/me", response_model=RecipientOut)
def get_my_recipient_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("recipient")),
) -> RecipientOut:
    """Return the waitlist profile linked to the authenticated recipient user."""
    recipient = db.scalar(select(Recipient).where(Recipient.user_id == current_user.id))
    if not recipient:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipient profile not found.")
    return recipient_to_out(recipient)


@router.patch("/{recipient_id}/priority", response_model=RecipientOut)
def update_recipient_priority(
    recipient_id: str,
    payload: RecipientPriorityUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("hospital_admin")),
) -> RecipientOut:
    """Update clinical urgency and waitlist duration for a recipient (Hospital Admin only)."""
    recipient = db.get(Recipient, recipient_id)
    if not recipient:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipient not found.")

    recipient.urgency = payload.urgency
    recipient.waitlist_months = payload.waitlistMonths
    append_audit_log(
        db,
        action="RECIPIENT_PRIORITY_UPDATED",
        actor=f"{current_user.full_name} (Hospital Admin)",
        actor_user_id=current_user.id,
        details=(
            f"Updated {recipient.id} urgency={recipient.urgency}/10, "
            f"waitlist={recipient.waitlist_months} months."
        ),
    )
    db.commit()
    db.refresh(recipient)
    return recipient_to_out(recipient)
