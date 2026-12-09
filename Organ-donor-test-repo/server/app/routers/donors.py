"""Donor profile and pledge management endpoints."""

import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Donor, User
from app.schemas import DonorCreateRequest, DonorOut, DonorUpdateRequest
from app.security import require_roles
from app.serializers import append_audit_log, donor_to_out

router = APIRouter(prefix="/api/donors", tags=["Donors"])


@router.get("", response_model=list[DonorOut])
def list_donors(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("hospital_admin")),
) -> list[DonorOut]:
    """List all registered donors (Hospital Admin only)."""
    donors = db.scalars(select(Donor).order_by(Donor.id)).all()
    return [donor_to_out(d) for d in donors]


@router.get("/me", response_model=DonorOut)
def get_my_donor_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("donor")),
) -> DonorOut:
    """Return the donor profile linked to the authenticated donor user."""
    donor = db.scalar(select(Donor).where(Donor.user_id == current_user.id))
    if not donor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Donor profile not found.")
    return donor_to_out(donor)


@router.put("/me", response_model=DonorOut)
def update_my_donor_profile(
    payload: DonorUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("donor")),
) -> DonorOut:
    """Persist updates to the authenticated donor's pledge and clinical typing."""
    donor = db.scalar(select(Donor).where(Donor.user_id == current_user.id))
    if not donor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Donor profile not found.")

    donor.blood_group = payload.bloodGroup
    donor.organs_pledged = payload.organsPledged
    donor.hla_a = payload.hlaTyping.A.strip()
    donor.hla_b = payload.hlaTyping.B.strip()
    donor.hla_dr = payload.hlaTyping.DR.strip()
    donor.location = payload.location.strip()
    donor.donor_consent_verified = payload.donorConsentVerified

    append_audit_log(
        db,
        action="DONOR_PLEDGE_UPDATED",
        actor=f"{current_user.full_name} (Donor)",
        actor_user_id=current_user.id,
        details=(
            f"Updated donor {donor.id}: Blood {donor.blood_group}, "
            f"Organs [{', '.join(donor.organs_pledged)}], Consent={donor.donor_consent_verified}."
        ),
    )
    db.commit()
    db.refresh(donor)
    return donor_to_out(donor)


@router.post("", response_model=DonorOut, status_code=status.HTTP_201_CREATED)
def create_donor(
    payload: DonorCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("hospital_admin")),
) -> DonorOut:
    """Create a new donor entry (Hospital Admin only)."""
    donor = Donor(
        id=f"DON-{uuid.uuid4().hex[:6].upper()}",
        name=payload.name.strip(),
        age=payload.age,
        gender=payload.gender,
        blood_group=payload.bloodGroup,
        organs_pledged=payload.organsPledged,
        hla_a=payload.hlaTyping.A.strip(),
        hla_b=payload.hlaTyping.B.strip(),
        hla_dr=payload.hlaTyping.DR.strip(),
        location=payload.location.strip(),
        distance_km=payload.distanceKm,
        procurement_status=payload.procurementStatus,
        organ_size_match_pct=payload.organSizeMatchPct,
        crossmatch_result=payload.crossmatchResult,
        donor_consent_verified=payload.donorConsentVerified,
    )
    db.add(donor)
    append_audit_log(
        db,
        action="DONOR_REGISTERED",
        actor=f"{current_user.full_name} (Hospital Admin)",
        actor_user_id=current_user.id,
        details=f"Registered donor {donor.id} ({donor.name}, {donor.blood_group}).",
    )
    db.commit()
    db.refresh(donor)
    return donor_to_out(donor)
