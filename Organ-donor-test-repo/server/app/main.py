"""FastAPI application entrypoint for OrganEase."""

from collections import Counter
from contextlib import asynccontextmanager
from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select, text
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import Base, SessionLocal, engine, get_db
from app.models import AuditLog, Donor, MatchDecision, Recipient
from app.routers import auth, chat, donors, matching, recipients
from app.schemas import PublicStatsOut
from app.seed import seed_initial_data


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Ensure tables exist and seed initial prototype records on startup."""
    Base.metadata.create_all(bind=engine)
    if get_settings().auto_seed:
        with SessionLocal() as db:
            seed_initial_data(db)
    yield


settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(donors.router)
app.include_router(recipients.router)
app.include_router(matching.router)
app.include_router(chat.router)


@app.get("/api/health", tags=["Health"])
def health_check(db: Session = Depends(get_db)) -> dict[str, str]:
    """Verify API and PostgreSQL database connectivity."""
    db.execute(text("SELECT 1"))
    return {"status": "ok", "database": "connected"}


@app.get("/api/stats", response_model=PublicStatsOut, tags=["Health"])
def public_stats(db: Session = Depends(get_db)) -> PublicStatsOut:
    """Return anonymized aggregate registry metrics for the public overview."""
    donors_list = db.scalars(select(Donor)).all()
    recipients_list = db.scalars(select(Recipient)).all()
    decisions_logged = db.scalar(select(func.count()).select_from(MatchDecision)) or 0
    audit_events = db.scalar(select(func.count()).select_from(AuditLog)) or 0

    supply_counter: Counter[str] = Counter()
    verified_donors = 0
    organs_pledged_total = 0
    for donor in donors_list:
        organs = donor.organs_pledged or []
        organs_pledged_total += len(organs)
        if donor.donor_consent_verified:
            verified_donors += 1
            for organ in organs:
                supply_counter[organ] += 1

    demand_counter: Counter[str] = Counter(
        rec.organ_needed for rec in recipients_list if rec.organ_needed
    )

    return PublicStatsOut(
        totalDonors=len(donors_list),
        verifiedDonors=verified_donors,
        activeRecipients=len(recipients_list),
        organsPledgedTotal=organs_pledged_total,
        decisionsLogged=decisions_logged,
        auditEvents=audit_events,
        organSupply=dict(supply_counter),
        organDemand=dict(demand_counter),
    )
