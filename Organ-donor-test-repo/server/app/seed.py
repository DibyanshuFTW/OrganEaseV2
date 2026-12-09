"""Idempotent database seed for prototype demonstration and demo user accounts."""

from datetime import datetime, timezone
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import AuditLog, Donor, Recipient, User
from app.security import hash_password


def seed_initial_data(db: Session) -> None:
    """Populate initial demo users, donors, recipients, and audit logs if empty."""
    has_users = db.scalar(select(User.id).limit(1)) is not None
    if has_users:
        return

    demo_password_hash = hash_password("OrganEase@2026")

    admin_user = User(
        email="admin@organease.in",
        full_name="Dr. K. Aris",
        password_hash=demo_password_hash,
        role="hospital_admin",
    )
    donor_user = User(
        email="donor@organease.in",
        full_name="Rohan Deshmukh",
        password_hash=demo_password_hash,
        role="donor",
    )
    recipient_user = User(
        email="recipient@organease.in",
        full_name="Aarav Sharma",
        password_hash=demo_password_hash,
        role="recipient",
    )
    db.add_all([admin_user, donor_user, recipient_user])
    db.flush()

    recipients = [
        Recipient(
            id="REC-2026-081",
            user_id=recipient_user.id,
            name="Aarav Sharma",
            age=42,
            gender="Male",
            blood_group="A+",
            organ_needed="Kidney",
            urgency=9,
            waitlist_months=34,
            hospital="AIIMS New Delhi, Nephrology Ward 4B",
            location="New Delhi, Delhi",
            lat=28.5672,
            lng=77.2100,
            hla_a="02, 24",
            hla_b="07, 35",
            hla_dr="04, 15",
            status="Waiting",
            notes="Dialysis dependent (3x/week). PRA 18%. High urgency priority.",
            registered_at=datetime(2023, 11, 14, tzinfo=timezone.utc),
        ),
        Recipient(
            id="REC-2026-104",
            name="Pooja Kulkarni",
            age=48,
            gender="Female",
            blood_group="O+",
            organ_needed="Liver",
            urgency=8,
            waitlist_months=18,
            hospital="KEM Hospital & Research Centre",
            location="Pune, Maharashtra",
            lat=18.5204,
            lng=73.8567,
            hla_a="01, 03",
            hla_b="08, 44",
            hla_dr="03, 07",
            status="Waiting",
            notes="MELD score 28. End-stage hepatic failure.",
            registered_at=datetime(2024, 9, 2, tzinfo=timezone.utc),
        ),
        Recipient(
            id="REC-2026-119",
            name="Dr. Rajesh Iyer",
            age=38,
            gender="Male",
            blood_group="B+",
            organ_needed="Heart",
            urgency=10,
            waitlist_months=9,
            hospital="Apollo Hospitals, Greams Road",
            location="Chennai, Tamil Nadu",
            lat=13.0604,
            lng=80.2496,
            hla_a="11, 29",
            hla_b="15, 51",
            hla_dr="11, 13",
            status="Critical Priority",
            notes="BiVAD dependent, Status 1A candidate under NOTTO registry.",
            registered_at=datetime(2025, 6, 18, tzinfo=timezone.utc),
        ),
        Recipient(
            id="REC-2026-135",
            name="Sunita Verma",
            age=52,
            gender="Female",
            blood_group="AB+",
            organ_needed="Kidney",
            urgency=7,
            waitlist_months=22,
            hospital="Medanta - The Medicity",
            location="Gurugram, Haryana",
            lat=28.4595,
            lng=77.0266,
            hla_a="02, 11",
            hla_b="35, 40",
            hla_dr="01, 04",
            status="Waiting",
            notes="Chronic glomerulonephritis, universal recipient.",
            registered_at=datetime(2024, 5, 10, tzinfo=timezone.utc),
        ),
    ]

    donors = [
        Donor(
            id="DON-9041",
            user_id=donor_user.id,
            name="Rohan Deshmukh",
            age=39,
            gender="Male",
            blood_group="A+",
            organs_pledged=["Kidney", "Liver", "Cornea"],
            hla_a="02, 24",
            hla_b="07, 44",
            hla_dr="04, 15",
            location="Fortis Memorial Research Institute, Gurugram",
            distance_km=32,
            procurement_status="Available (Cold Ischemia Time: 3.2 hrs remaining)",
            organ_size_match_pct=2,
            crossmatch_result="Negative",
            donor_consent_verified=True,
        ),
        Donor(
            id="DON-9055",
            name="Ananya Mukherjee (Deceased Pledge)",
            age=44,
            gender="Female",
            blood_group="O+",
            organs_pledged=["Kidney", "Liver", "Pancreas"],
            hla_a="02, 03",
            hla_b="07, 35",
            hla_dr="04, 07",
            location="Ruby Hall Clinic, Pune",
            distance_km=45,
            procurement_status="Available (Cold Ischemia Time: 7.5 hrs remaining)",
            organ_size_match_pct=-4,
            crossmatch_result="Negative",
            donor_consent_verified=True,
        ),
        Donor(
            id="DON-9082",
            name="Vikram Malhotra",
            age=35,
            gender="Male",
            blood_group="O+",
            organs_pledged=["Kidney", "Liver", "Heart"],
            hla_a="01, 03",
            hla_b="08, 44",
            hla_dr="03, 07",
            location="Sir Ganga Ram Hospital, New Delhi",
            distance_km=14,
            procurement_status="Available (Cold Ischemia Time: 11 hrs remaining)",
            organ_size_match_pct=1,
            crossmatch_result="Negative",
            donor_consent_verified=True,
        ),
        Donor(
            id="DON-9099",
            name="Kavita Nair (Deceased Pledge)",
            age=51,
            gender="Female",
            blood_group="B+",
            organs_pledged=["Heart", "Kidney"],
            hla_a="11, 29",
            hla_b="15, 18",
            hla_dr="11, 13",
            location="MIOT International, Chennai",
            distance_km=18,
            procurement_status="Under evaluation",
            organ_size_match_pct=-3,
            crossmatch_result="Negative",
            donor_consent_verified=True,
        ),
    ]

    logs = [
        AuditLog(
            log_code="LOG-1028",
            action="PRIORITY_REFRESH",
            actor="System Priority Daemon",
            details="Initialized national waitlist priority scores (4 active recipients).",
        ),
        AuditLog(
            log_code="LOG-1029",
            action="REGISTRY_SEEDED",
            actor="Dr. K. Aris (Transplant Coordinator)",
            actor_user_id=admin_user.id,
            details="Verified baseline NOTTO prototype records in PostgreSQL.",
        ),
    ]

    db.add_all(recipients + donors + logs)
    db.commit()
