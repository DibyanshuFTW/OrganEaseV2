"""FastAPI application entrypoint for OrganEase."""

from contextlib import asynccontextmanager
from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import Base, SessionLocal, engine, get_db
from app.routers import auth, chat, donors, matching, recipients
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
