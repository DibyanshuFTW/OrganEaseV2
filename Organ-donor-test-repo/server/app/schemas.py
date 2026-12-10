"""Pydantic v2 request and response schemas for OrganEase API."""

from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, EmailStr, Field

RoleType = Literal["hospital_admin", "donor", "recipient"]
BloodGroupType = Literal["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"]
DecisionType = Literal["approved", "rejected"]


class HlaTyping(BaseModel):
    A: str = ""
    B: str = ""
    DR: str = ""


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=2, max_length=150)
    role: RoleType = "donor"
    blood_group: BloodGroupType = "O+"
    organ_needed: str | None = "Kidney"
    organs_pledged: list[str] | None = None
    location: str | None = "New Delhi, Delhi"
    hospital: str | None = "AIIMS New Delhi"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    full_name: str
    role: str
    is_active: bool
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class DonorOut(BaseModel):
    id: str
    user_id: int | None = None
    name: str
    age: int
    gender: str
    bloodGroup: str
    organsPledged: list[str]
    hlaTyping: HlaTyping
    location: str
    distanceKm: float
    procurementStatus: str
    organSizeMatchPct: float
    crossmatchResult: str
    donorConsentVerified: bool


class DonorUpdateRequest(BaseModel):
    bloodGroup: BloodGroupType
    organsPledged: list[str] = Field(min_length=1)
    hlaTyping: HlaTyping
    location: str = Field(min_length=2, max_length=255)
    donorConsentVerified: bool


class DonorCreateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    age: int = Field(ge=18, le=85, default=35)
    gender: str = "Male"
    bloodGroup: BloodGroupType
    organsPledged: list[str] = Field(min_length=1)
    hlaTyping: HlaTyping = HlaTyping()
    location: str = "New Delhi, Delhi"
    distanceKm: float = Field(ge=0, default=25.0)
    procurementStatus: str = "Available"
    organSizeMatchPct: float = 0.0
    crossmatchResult: str = "Negative"
    donorConsentVerified: bool = True


class RecipientOut(BaseModel):
    id: str
    user_id: int | None = None
    name: str
    age: int
    gender: str
    bloodGroup: str
    organNeeded: str
    urgency: int
    waitlistMonths: int
    priorityScore: float
    hospital: str
    location: str
    hlaTyping: HlaTyping
    status: str
    notes: str
    registeredAt: datetime


class RecipientPriorityUpdate(BaseModel):
    urgency: int = Field(ge=1, le=10)
    waitlistMonths: int = Field(ge=0, le=120)


class ShapFactorOut(BaseModel):
    factor: str
    value: str
    impact: str
    percentage: int
    rawWeight: float
    color: str


class MatchAnalysisOut(BaseModel):
    compatible: bool
    score: float
    confidence: float
    algorithm: str | None = None
    breakdown: list[ShapFactorOut] = []
    reason: str | None = None


class RankedDonorMatchOut(BaseModel):
    donor: DonorOut
    analysis: MatchAnalysisOut
    decision: str | None = None
    decidedBy: str | None = None


class RecipientMatchResponse(BaseModel):
    recipient: RecipientOut
    matches: list[RankedDonorMatchOut]


class MatchDecisionRequest(BaseModel):
    recipientId: str
    donorId: str
    decision: DecisionType


class MatchDecisionOut(BaseModel):
    recipientId: str
    donorId: str
    decision: str
    matchScore: float
    decidedBy: str
    createdAt: datetime


class AuditLogOut(BaseModel):
    id: str
    timestamp: str
    action: str
    actor: str
    details: str
    createdAt: datetime


class ChatRequest(BaseModel):
    query: str = Field(min_length=1, max_length=1000)


class ChatResponse(BaseModel):
    reply: str
    source: str | None = None


class PublicStatsOut(BaseModel):
    totalDonors: int
    verifiedDonors: int
    activeRecipients: int
    organsPledgedTotal: int
    decisionsLogged: int
    auditEvents: int
    organSupply: dict[str, int]
    organDemand: dict[str, int]
