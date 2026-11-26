"""SQLAlchemy engine/session setup.

DATABASE_URL picks the backend:
  mysql+pymysql://user:pass@host:3306/dbname   (production / real use)
  sqlite:///./test.db                           (quick local try-out, tests)

Defaults to a local MySQL instance so `uvicorn app.main:app` works out of the
box once the database from docs/SETUP.md has been created.
"""

from __future__ import annotations

import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

load_dotenv()  # reads backend/.env if present; real env vars always take priority

DATABASE_URL = os.environ.get(
    "DATABASE_URL", "mysql+pymysql://ann_app:ann_app_pw@localhost:3306/ann_crypto"
)

# check_same_thread only matters for SQLite (used in tests); MySQL ignores it.
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, pool_pre_ping=True, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db() -> Session:
    """FastAPI dependency: yields a DB session, always closed after the request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    """Create tables that don't exist yet. Safe to call on every startup."""
    from app.db import models  # noqa: F401  (registers models on Base.metadata)

    Base.metadata.create_all(bind=engine)
