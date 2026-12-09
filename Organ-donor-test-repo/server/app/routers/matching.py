"""Clinical matching, crossmatch decision persistence, and audit trail endpoints."""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.matching import compute_match_explanation
from app.models import AuditLog, Donor, MatchDecision, Recipient, User
from app.schemas import (
    AuditLogOut,
    MatchAnalysisOut,
    MatchDecisionOut,
    MatchDecisionRequest,
    RankedDonorMatchOut,
    RecipientMatchResponse,
)
from app.security import require_roles
from app.serializers import append_audit_log, audit_log_to_out, donor_to_out, recipient_to_out

router = APIRouter(prefix="/api", tags=["Matching & Audit"])


@router.get("/matching/recipients/{recipient_id}", response_model=RecipientMatchResponse)
def get_ranked_matches_for_recipient(
    recipient_id: str,
    organ: str | None = Query(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("hospital_admin")),
) -> RecipientMatchResponse:
    """Evaluate and rank all donors for a given recipient (Hospital Admin only)."""
    recipient = db.get(Recipient, recipient_id)
    if not recipient:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipient not found.")

    donors = db.scalars(select(Donor).order_by(Donor.id)).all()
    decisions = db.scalars(
        select(MatchDecision).where(MatchDecision.recipient_id == recipient_id)
    ).all()
    decision_map = {d.donor_id: d for d in decisions}

    ranked: list[RankedDonorMatchOut] = []
    for donor in donors:
        if organ and organ != "All" and organ not in (donor.organs_pledged or []):
            continue
        analysis_dict = compute_match_explanation(donor, recipient)
        dec = decision_map.get(donor.id)
        ranked.append(
            RankedDonorMatchOut(
                donor=donor_to_out(donor),
                analysis=MatchAnalysisOut(**analysis_dict),
                decision=dec.decision if dec else None,
                decidedBy=dec.decided_by_name if dec else None,
            )
        )

    ranked.sort(key=lambda item: (item.analysis.compatible, item.analysis.score), reverse=True)
    return RecipientMatchResponse(recipient=recipient_to_out(recipient), matches=ranked)


@router.post("/matching/decisions", response_model=MatchDecisionOut)
def record_match_decision(
    payload: MatchDecisionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("hospital_admin")),
) -> MatchDecisionOut:
    """Persist a provisional approval or rejection and append to the audit log."""
    recipient = db.get(Recipient, payload.recipientId)
    donor = db.get(Donor, payload.donorId)
    if not recipient or not donor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Donor or recipient not found.")

    analysis = compute_match_explanation(donor, recipient)
    if payload.decision == "approved" and not analysis["compatible"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot approve incompatible match: {analysis['reason']}",
        )

    existing = db.scalar(
        select(MatchDecision).where(
            MatchDecision.recipient_id == recipient.id,
            MatchDecision.donor_id == donor.id,
        )
    )
    if existing:
        existing.decision = payload.decision
        existing.match_score = analysis["score"]
        existing.decided_by_user_id = current_user.id
        existing.decided_by_name = current_user.full_name
        decision_row = existing
    else:
        decision_row = MatchDecision(
            recipient_id=recipient.id,
            donor_id=donor.id,
            decision=payload.decision,
            match_score=analysis["score"],
            decided_by_user_id=current_user.id,
            decided_by_name=current_user.full_name,
        )
        db.add(decision_row)

    action = "MATCH_PROVISIONALLY_APPROVED" if payload.decision == "approved" else "MATCH_DECLINED"
    append_audit_log(
        db,
        action=action,
        actor=f"{current_user.full_name} (Hospital Admin)",
        actor_user_id=current_user.id,
        details=(
            f"{payload.decision.upper()} donor {donor.id} for recipient {recipient.id} "
            f"({recipient.organ_needed}, score {analysis['score']})."
        ),
    )
    db.commit()
    db.refresh(decision_row)

    return MatchDecisionOut(
        recipientId=decision_row.recipient_id,
        donorId=decision_row.donor_id,
        decision=decision_row.decision,
        matchScore=decision_row.match_score,
        decidedBy=decision_row.decided_by_name,
        createdAt=decision_row.created_at,
    )


@router.get("/audit-logs", response_model=list[AuditLogOut])
def list_audit_logs(
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("hospital_admin")),
) -> list[AuditLogOut]:
    """Return recent immutable compliance audit logs (Hospital Admin only)."""
    logs = db.scalars(select(AuditLog).order_by(AuditLog.id.desc()).limit(limit)).all()
    return [audit_log_to_out(entry) for entry in logs]
