"""SQLAlchemy ORM models for users, donors, recipients, match decisions, and audit logs."""

from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    """Authenticated platform user with role-based access control."""

    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    full_name: Mapped[str] = mapped_column(String(150), nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(32), nullable=False, index=True)  # hospital_admin | donor | recipient
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)

    donor_profile: Mapped["Donor | None"] = relationship(back_populates="user", uselist=False)
    recipient_profile: Mapped["Recipient | None"] = relationship(back_populates="user", uselist=False)


class Donor(Base):
    """Registered organ donor pledge and clinical typing record."""

    __tablename__ = "donors"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), unique=True, nullable=True)
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    age: Mapped[int] = mapped_column(Integer, default=35, nullable=False)
    gender: Mapped[str] = mapped_column(String(24), default="Male", nullable=False)
    blood_group: Mapped[str] = mapped_column(String(8), nullable=False, index=True)
    organs_pledged: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    hla_a: Mapped[str] = mapped_column(String(64), default="", nullable=False)
    hla_b: Mapped[str] = mapped_column(String(64), default="", nullable=False)
    hla_dr: Mapped[str] = mapped_column(String(64), default="", nullable=False)
    location: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    distance_km: Mapped[float] = mapped_column(Float, default=25.0, nullable=False)
    procurement_status: Mapped[str] = mapped_column(String(160), default="Available", nullable=False)
    organ_size_match_pct: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    crossmatch_result: Mapped[str] = mapped_column(String(32), default="Negative", nullable=False)
    donor_consent_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    user: Mapped["User | None"] = relationship(back_populates="donor_profile")


class Recipient(Base):
    """Waitlisted transplant recipient record."""

    __tablename__ = "recipients"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), unique=True, nullable=True)
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    age: Mapped[int] = mapped_column(Integer, default=40, nullable=False)
    gender: Mapped[str] = mapped_column(String(24), default="Female", nullable=False)
    blood_group: Mapped[str] = mapped_column(String(8), nullable=False, index=True)
    organ_needed: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    urgency: Mapped[int] = mapped_column(Integer, default=5, nullable=False)
    waitlist_months: Mapped[int] = mapped_column(Integer, default=12, nullable=False)
    hospital: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    location: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    lat: Mapped[float | None] = mapped_column(Float, nullable=True)
    lng: Mapped[float | None] = mapped_column(Float, nullable=True)
    hla_a: Mapped[str] = mapped_column(String(64), default="", nullable=False)
    hla_b: Mapped[str] = mapped_column(String(64), default="", nullable=False)
    hla_dr: Mapped[str] = mapped_column(String(64), default="", nullable=False)
    status: Mapped[str] = mapped_column(String(64), default="Waiting", nullable=False)
    notes: Mapped[str] = mapped_column(Text, default="", nullable=False)
    registered_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)

    user: Mapped["User | None"] = relationship(back_populates="recipient_profile")


class MatchDecision(Base):
    """Clinician provisional approval or rejection for a recipient-donor pair."""

    __tablename__ = "match_decisions"
    __table_args__ = (UniqueConstraint("recipient_id", "donor_id", name="uq_recipient_donor_decision"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    recipient_id: Mapped[str] = mapped_column(ForeignKey("recipients.id", ondelete="CASCADE"), nullable=False, index=True)
    donor_id: Mapped[str] = mapped_column(ForeignKey("donors.id", ondelete="CASCADE"), nullable=False, index=True)
    decision: Mapped[str] = mapped_column(String(16), nullable=False)  # approved | rejected
    match_score: Mapped[float] = mapped_column(Float, nullable=False)
    decided_by_user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    decided_by_name: Mapped[str] = mapped_column(String(150), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class AuditLog(Base):
    """Immutable compliance log for allocation reviews and clinical profile updates."""

    __tablename__ = "audit_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    log_code: Mapped[str] = mapped_column(String(32), unique=True, nullable=False)
    action: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    actor: Mapped[str] = mapped_column(String(150), nullable=False)
    actor_user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    details: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
