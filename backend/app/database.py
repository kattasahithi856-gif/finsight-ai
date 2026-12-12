"""SQLite connection and SQLAlchemy session setup."""

from pathlib import Path
from typing import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker


# Resolve the database path from this file, so it works regardless of the
# directory from which Uvicorn is started.
BACKEND_DIR = Path(__file__).resolve().parents[1]
DATABASE_URL = f"sqlite:///{(BACKEND_DIR / 'finsight.db').as_posix()}"

# SQLite needs this option when connections are used by FastAPI across threads.
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
)

# Each request gets its own database session.
SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
)


class Base(DeclarativeBase):
    """Base class inherited by all SQLAlchemy models."""


def get_db() -> Generator[Session, None, None]:
    """Yield a database session and always close it after the request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def create_tables() -> None:
    """Create all tables registered on Base's metadata."""
    # Import here so model classes are registered before create_all runs.
    from app import models  # noqa: F401

    Base.metadata.create_all(bind=engine)