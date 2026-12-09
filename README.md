# OrganEase

OrganEase is a clinical decision-support and organ transplant coordination prototype for Indian hospital networks (NOTTO/SOTTO & THOTA 1994).

## Architecture
- **Frontend:** React 19, Vite, Tailwind CSS (`Organ-donor-test-repo/client`)
- **Backend API:** Python FastAPI + SQLAlchemy 2.0 (`Organ-donor-test-repo/server`)
- **Database:** PostgreSQL (`psycopg` driver)
- **Authentication:** JWT Bearer tokens (`PyJWT`) + `bcrypt` password hashing + Role-Based Access Control (`hospital_admin`, `donor`, `recipient`)

## Features
- **Authentication & RBAC:** Sign up / sign in with persisted PostgreSQL users and role-restricted portals.
- **Clinical Pre-Filter & Match Scoring:** Server-side ABO compatibility, consent, and organ checks followed by weighted HLA, distance, age, size, and urgency attribution.
- **Persistent Donor & Recipient Portals:** Donors update pledged organs, blood group, HLA typing, and consent in PostgreSQL; hospital admins review ranked candidates, record provisional approvals/declines, and view an immutable audit trail.
- **Clinical Guidelines Assistant:** Grounded FAQ endpoint (`POST /api/chat`).

## Getting Started

### 1. Start PostgreSQL
Using Docker Compose (from `Organ-donor-test-repo/`):
```bash
docker compose up -d
```
Or point `DATABASE_URL` in `server/.env` to any local or hosted PostgreSQL database.

### 2. Run the FastAPI Backend
```bash
cd Organ-donor-test-repo/server
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```
API docs are available at `http://localhost:8000/docs`.

### 3. Run the React Frontend
```bash
cd Organ-donor-test-repo/client
npm install
npm run dev
```
Open `http://localhost:5173`.

## Demo Accounts (Seeded Automatically)
Password for all demo accounts: `OrganEase@2026`
- **Hospital Admin:** `admin@organease.in`
- **Donor:** `donor@organease.in`
- **Recipient:** `recipient@organease.in`

## Note
This is a prototype and not a certified medical system. Use sample data only, not real patient data.
