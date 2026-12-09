"""Shared ORM-to-schema serializers and audit-log helpers."""

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.matching import calculate_recipient_priority
from app.models import AuditLog, Donor, Recipient
from app.schemas import AuditLogOut, DonorOut, HlaTyping, RecipientOut


def donor_to_out(donor: Donor) -> DonorOut:
    return DonorOut(
        id=donor.id,
        user_id=donor.user_id,
        name=donor.name,
        age=donor.age,
        gender=donor.gender,
        bloodGroup=donor.blood_group,
        organsPledged=list(donor.organs_pledged or []),
        hlaTyping=HlaTyping(A=donor.hla_a, B=donor.hla_b, DR=donor.hla_dr),
        location=donor.location,
        distanceKm=donor.distance_km,
        procurementStatus=donor.procurement_status,
        organSizeMatchPct=donor.organ_size_match_pct,
        crossmatchResult=donor.crossmatch_result,
        donorConsentVerified=donor.donor_consent_verified,
    )


def recipient_to_out(recipient: Recipient) -> RecipientOut:
    return RecipientOut(
        id=recipient.id,
        user_id=recipient.user_id,
        name=recipient.name,
        age=recipient.age,
        gender=recipient.gender,
        bloodGroup=recipient.blood_group,
        organNeeded=recipient.organ_needed,
        urgency=recipient.urgency,
        waitlistMonths=recipient.waitlist_months,
        priorityScore=calculate_recipient_priority(recipient.urgency, recipient.waitlist_months),
        hospital=recipient.hospital,
        location=recipient.location,
        hlaTyping=HlaTyping(A=recipient.hla_a, B=recipient.hla_b, DR=recipient.hla_dr),
        status=recipient.status,
        notes=recipient.notes,
        registeredAt=recipient.registered_at,
    )


def audit_log_to_out(log: AuditLog) -> AuditLogOut:
    return AuditLogOut(
        id=log.log_code,
        timestamp=log.created_at.strftime("%H:%M UTC"),
        action=log.action,
        actor=log.actor,
        details=log.details,
        createdAt=log.created_at,
    )


def append_audit_log(
    db: Session,
    *,
    action: str,
    actor: str,
    details: str,
    actor_user_id: int | None = None,
) -> AuditLog:
    """Append a sequential compliance audit entry to the database."""
    max_id = db.scalar(select(func.max(AuditLog.id))) or 0
    log = AuditLog(
        log_code=f"LOG-{1030 + max_id}",
        action=action,
        actor=actor,
        actor_user_id=actor_user_id,
        details=details,
    )
    db.add(log)
    return log
