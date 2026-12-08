import os
from contextlib import closing
import psycopg2
from psycopg2.extras import RealDictCursor
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="OrganEase API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_conn():
    db_url = os.getenv("DATABASE_URL")
    if not db_url:
        raise HTTPException(status_code=500, detail="DATABASE_URL is not configured in .env")
    return psycopg2.connect(db_url, cursor_factory=RealDictCursor)


class AuditLogCreate(BaseModel):
    id: str
    timestamp: str
    action: str
    actor: str
    details: str


@app.get("/api/health")
def health_check():
    return {"status": "ok"}


@app.get("/api/recipients")
def get_recipients():
    try:
        with closing(get_conn()) as conn, conn.cursor() as cur:
            cur.execute("SELECT * FROM recipients ORDER BY urgency DESC, waitlist_months DESC;")
            rows = cur.fetchall()
            return [
                {
                    "id": r["id"],
                    "name": r["name"],
                    "age": r["age"],
                    "gender": r["gender"],
                    "bloodGroup": r["blood_group"],
                    "organNeeded": r["organ_needed"],
                    "urgency": r["urgency"],
                    "waitlistMonths": r["waitlist_months"],
                    "hospital": r["hospital"],
                    "location": r["location"],
                    "coordinates": {"lat": r["latitude"], "lng": r["longitude"]},
                    "hlaTyping": {"A": r["hla_a"], "B": r["hla_b"], "DR": r["hla_dr"]},
                    "status": r["status"],
                    "notes": r["notes"],
                }
                for r in rows
            ]
    except psycopg2.Error as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


@app.get("/api/donors")
def get_donors():
    try:
        with closing(get_conn()) as conn, conn.cursor() as cur:
            cur.execute("SELECT * FROM donors ORDER BY id;")
            rows = cur.fetchall()
            return [
                {
                    "id": d["id"],
                    "name": d["name"],
                    "age": d["age"],
                    "gender": d["gender"],
                    "bloodGroup": d["blood_group"],
                    "organsPledged": d["organs_pledged"],
                    "hlaTyping": {"A": d["hla_a"], "B": d["hla_b"], "DR": d["hla_dr"]},
                    "location": d["location"],
                    "distanceKm": d["distance_km"],
                    "procurementStatus": d["procurement_status"],
                    "organSizeMatchPct": d["organ_size_match_pct"],
                    "crossmatchResult": d["crossmatch_result"],
                    "donorConsentVerified": d["donor_consent_verified"],
                }
                for d in rows
            ]
    except psycopg2.Error as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


@app.get("/api/audit-logs")
def get_audit_logs():
    try:
        with closing(get_conn()) as conn, conn.cursor() as cur:
            cur.execute("SELECT id, timestamp_label AS timestamp, action, actor, details FROM audit_logs ORDER BY created_at DESC;")
            return cur.fetchall()
    except psycopg2.Error as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


@app.post("/api/audit-logs", status_code=201)
def create_audit_log(log: AuditLogCreate):
    try:
        with closing(get_conn()) as conn, conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO audit_logs (id, timestamp_label, action, actor, details)
                VALUES (%s, %s, %s, %s, %s)
                ON CONFLICT (id) DO NOTHING;
                """,
                (log.id, log.timestamp, log.action, log.actor, log.details),
            )
            conn.commit()
            return log
    except psycopg2.Error as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")
