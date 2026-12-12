"""Expense creation, history, and summary endpoints."""

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Expense
from app.schemas import ExpenseCreate, ExpenseResponse
from app.utils.calculations import money

router = APIRouter(prefix="/expenses", tags=["Expenses"])


@router.post("", response_model=ExpenseResponse, status_code=status.HTTP_201_CREATED)
def create_expense(payload: ExpenseCreate, db: Session = Depends(get_db)):
    """Add a business expense."""
    expense = Expense(**payload.model_dump())
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense


@router.get("", response_model=list[ExpenseResponse])
def list_expenses(
    start: datetime | None = Query(default=None),
    end: datetime | None = Query(default=None),
    db: Session = Depends(get_db),
):
    """Return expenses, optionally filtered by inclusive start and exclusive end."""
    if start is not None and end is not None and start >= end:
        raise HTTPException(status_code=400, detail="start must be earlier than end.")

    query = db.query(Expense)
    if start is not None:
        query = query.filter(Expense.incurred_at >= start)
    if end is not None:
        query = query.filter(Expense.incurred_at < end)
    return query.order_by(Expense.incurred_at.desc(), Expense.id.desc()).all()


@router.get("/summary")
def expense_summary(
    start: datetime | None = Query(default=None),
    end: datetime | None = Query(default=None),
    db: Session = Depends(get_db),
):
    """Return total expenses and totals grouped by category."""
    if start is not None and end is not None and start >= end:
        raise HTTPException(status_code=400, detail="start must be earlier than end.")

    query = db.query(
        Expense.category.label("category"),
        func.coalesce(func.sum(Expense.amount), 0.0).label("total"),
        func.count(Expense.id).label("expense_count"),
    )
    if start is not None:
        query = query.filter(Expense.incurred_at >= start)
    if end is not None:
        query = query.filter(Expense.incurred_at < end)

    rows = query.group_by(Expense.category).order_by(Expense.category).all()
    categories = [
        {
            "category": row.category,
            "total": money(float(row.total or 0.0)),
            "expense_count": int(row.expense_count),
        }
        for row in rows
    ]
    return {
        "total_expenses": money(sum(item["total"] for item in categories)),
        "expense_count": sum(item["expense_count"] for item in categories),
        "by_category": categories,
        "start": start.isoformat() if start else None,
        "end": end.isoformat() if end else None,
    }