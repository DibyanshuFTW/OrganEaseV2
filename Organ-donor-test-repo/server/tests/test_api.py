"""End-to-end API tests covering auth, RBAC, persistence, matching, and audit logs."""

import os
from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

os.environ.setdefault("AUTO_SEED", "false")
os.environ.setdefault("JWT_SECRET_KEY", "test-secret-key-at-least-32-characters-long")

from app.database import Base, get_db  # noqa: E402
from app.main import app  # noqa: E402
from app.seed import seed_initial_data  # noqa: E402

TEST_ENGINE = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=TEST_ENGINE)


def override_get_db() -> Generator[Session, None, None]:
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(autouse=True)
def reset_database() -> Generator[None, None, None]:
    Base.metadata.drop_all(bind=TEST_ENGINE)
    Base.metadata.create_all(bind=TEST_ENGINE)
    with TestingSessionLocal() as db:
        seed_initial_data(db)
    yield
    Base.metadata.drop_all(bind=TEST_ENGINE)


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)


def login_as(client: TestClient, email: str, password: str = "OrganEase@2026") -> dict[str, str]:
    resp = client.post("/api/auth/login", json={"email": email, "password": password})
    assert resp.status_code == 200, resp.text
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_health_endpoint(client: TestClient) -> None:
    resp = client.get("/api/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"


def test_public_stats_endpoint(client: TestClient) -> None:
    resp = client.get("/api/stats")
    assert resp.status_code == 200
    data = resp.json()
    assert data["totalDonors"] >= 1
    assert data["activeRecipients"] >= 1
    assert isinstance(data["organSupply"], dict)
    assert isinstance(data["organDemand"], dict)


def test_register_login_and_me(client: TestClient) -> None:
    reg = client.post(
        "/api/auth/register",
        json={
            "email": "new.donor@example.com",
            "password": "StrongPassword123!",
            "full_name": "Meera Joshi",
            "role": "donor",
            "blood_group": "O-",
            "organs_pledged": ["Kidney", "Cornea"],
            "location": "Mumbai, Maharashtra",
        },
    )
    assert reg.status_code == 201, reg.text
    body = reg.json()
    assert body["user"]["email"] == "new.donor@example.com"
    assert body["user"]["role"] == "donor"

    headers = {"Authorization": f"Bearer {body['access_token']}"}
    me = client.get("/api/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["full_name"] == "Meera Joshi"

    # Duplicate email returns 409
    dup = client.post(
        "/api/auth/register",
        json={
            "email": "new.donor@example.com",
            "password": "StrongPassword123!",
            "full_name": "Meera Joshi",
            "role": "donor",
        },
    )
    assert dup.status_code == 409

    # Wrong password returns 401
    bad_login = client.post(
        "/api/auth/login",
        json={"email": "new.donor@example.com", "password": "wrong-password"},
    )
    assert bad_login.status_code == 401


def test_rbac_enforcement(client: TestClient) -> None:
    # Unauthenticated blocked
    assert client.get("/api/recipients").status_code == 401
    assert client.get("/api/audit-logs").status_code == 401

    # Donor cannot access admin matching or audit logs
    donor_headers = login_as(client, "donor@organease.in")
    assert client.get("/api/matching/recipients/REC-2026-081", headers=donor_headers).status_code == 403
    assert client.get("/api/audit-logs", headers=donor_headers).status_code == 403


def test_donor_update_persists_and_affects_matching(client: TestClient) -> None:
    donor_headers = login_as(client, "donor@organease.in")
    profile = client.get("/api/donors/me", headers=donor_headers)
    assert profile.status_code == 200
    assert profile.json()["id"] == "DON-9041"

    # Change donor blood group from A+ to B+ (incompatible with A+ recipient REC-2026-081)
    updated = client.put(
        "/api/donors/me",
        headers=donor_headers,
        json={
            "bloodGroup": "B+",
            "organsPledged": ["Kidney", "Liver"],
            "hlaTyping": {"A": "02, 24", "B": "07, 44", "DR": "04, 15"},
            "location": "Gurugram, Haryana",
            "donorConsentVerified": True,
        },
    )
    assert updated.status_code == 200
    assert updated.json()["bloodGroup"] == "B+"

    # Verify admin matching reflects the persisted blood group change
    admin_headers = login_as(client, "admin@organease.in")
    matches_resp = client.get("/api/matching/recipients/REC-2026-081", headers=admin_headers)
    assert matches_resp.status_code == 200
    don_9041 = next(m for m in matches_resp.json()["matches"] if m["donor"]["id"] == "DON-9041")
    assert don_9041["analysis"]["compatible"] is False
    assert "ABO Incompatibility" in don_9041["analysis"]["reason"]


def test_matching_decision_and_audit_log_persistence(client: TestClient) -> None:
    admin_headers = login_as(client, "admin@organease.in")

    # Approve compatible match DON-9041 (A+) -> REC-2026-081 (A+)
    decision_resp = client.post(
        "/api/matching/decisions",
        headers=admin_headers,
        json={
            "recipientId": "REC-2026-081",
            "donorId": "DON-9041",
            "decision": "approved",
        },
    )
    assert decision_resp.status_code == 200, decision_resp.text
    assert decision_resp.json()["decision"] == "approved"

    # Incompatible approval is blocked with 400 (DON-9099 is B+, REC-2026-081 is A+)
    bad_decision = client.post(
        "/api/matching/decisions",
        headers=admin_headers,
        json={
            "recipientId": "REC-2026-081",
            "donorId": "DON-9099",
            "decision": "approved",
        },
    )
    assert bad_decision.status_code == 400

    # Verify decision persists on match fetch and audit log entry was appended
    matches_resp = client.get("/api/matching/recipients/REC-2026-081", headers=admin_headers)
    don_9041 = next(m for m in matches_resp.json()["matches"] if m["donor"]["id"] == "DON-9041")
    assert don_9041["decision"] == "approved"

    logs_resp = client.get("/api/audit-logs", headers=admin_headers)
    assert logs_resp.status_code == 200
    assert logs_resp.json()[0]["action"] == "MATCH_PROVISIONALLY_APPROVED"


def test_recipient_and_chat_endpoints(client: TestClient) -> None:
    rec_headers = login_as(client, "recipient@organease.in")
    me_rec = client.get("/api/recipients/me", headers=rec_headers)
    assert me_rec.status_code == 200
    assert me_rec.json()["id"] == "REC-2026-081"

    chat_resp = client.post("/api/chat", json={"query": "What is a Green Corridor?"})
    assert chat_resp.status_code == 200
    assert "Green Corridor" in chat_resp.json()["reply"]
    assert chat_resp.json()["source"] is not None
