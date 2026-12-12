"""Business dashboard endpoint."""

from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import DashboardSummary
from app.services.analytics_service import get_dashboard_summary

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("", response_model=DashboardSummary)
def dashboard(
    summary_date: date | None = Query(default=None, alias="date"),
    db: Session = Depends(get_db),
):
    """Return lifetime totals plus daily and monthly summaries.

    Pass `?date=YYYY-MM-DD` to calculate the daily and monthly sections for
    another calendar date. Lifetime totals still cover all recorded history.
    """
    return get_dashboard_summary(db, today=summary_date)
    