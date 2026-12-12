"""Business analytics calculations for dashboard endpoints."""

from datetime import date, datetime, time, timedelta

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models import Expense, Product, Sale
from app.utils.calculations import money


def _day_bounds(day: date) -> tuple[datetime, datetime]:
    """Return inclusive start and exclusive end timestamps for a calendar day."""
    start = datetime.combine(day, time.min)
    return start, start + timedelta(days=1)


def _month_bounds(day: date) -> tuple[datetime, datetime]:
    """Return inclusive start and exclusive end timestamps for the month of day."""
    start = datetime(day.year, day.month, 1)
    if day.month == 12:
        end = datetime(day.year + 1, 1, 1)
    else:
        end = datetime(day.year, day.month + 1, 1)
    return start, end


def _sum_sales_revenue(db: Session, start: datetime, end: datetime) -> float:
    """Sum recorded sales revenue in the given time window."""
    value = (
        db.query(func.coalesce(func.sum(Sale.quantity * Sale.unit_price), 0.0))
        .filter(Sale.sold_at >= start, Sale.sold_at < end)
        .scalar()
    )
    return money(float(value or 0.0))


def _sum_expenses(db: Session, start: datetime, end: datetime) -> float:
    """Sum recorded expenses in the given time window."""
    value = (
        db.query(func.coalesce(func.sum(Expense.amount), 0.0))
        .filter(Expense.incurred_at >= start, Expense.incurred_at < end)
        .scalar()
    )
    return money(float(value or 0.0))


def get_dashboard_summary(db: Session, today: date | None = None) -> dict:
    """Calculate lifetime, daily, and monthly business summary values."""
    today = today or date.today()
    day_start, day_end = _day_bounds(today)
    month_start, month_end = _month_bounds(today)

    total_revenue = money(
        float(
            db.query(func.coalesce(func.sum(Sale.quantity * Sale.unit_price), 0.0))
            .scalar()
            or 0.0
        )
    )
    total_expenses = money(float(db.query(func.coalesce(func.sum(Expense.amount), 0.0)).scalar() or 0.0))

    # Gross profit uses the product's current cost price as an estimate.
    gross_profit_value = (
        db.query(
            func.coalesce(
                func.sum(Sale.quantity * (Sale.unit_price - Product.cost_price)),
                0.0,
            )
        )
        .join(Product, Sale.product_id == Product.id)
        .scalar()
    )
    estimated_gross_profit = money(float(gross_profit_value or 0.0))

    sales_by_product = (
        db.query(
            Product.id,
            Product.name,
            func.coalesce(func.sum(Sale.quantity), 0).label("units_sold"),
            func.coalesce(func.sum(Sale.quantity * Sale.unit_price), 0.0).label("revenue"),
        )
        .outerjoin(Sale, Sale.product_id == Product.id)
        .group_by(Product.id, Product.name)
        .all()
    )

    product_rows = [
        {
            "product_id": row.id,
            "product_name": row.name,
            "units_sold": int(row.units_sold or 0),
            "revenue": money(float(row.revenue or 0.0)),
        }
        for row in sales_by_product
    ]

    best_selling_products = sorted(
        (row for row in product_rows if row["units_sold"] > 0),
        key=lambda row: (row["units_sold"], row["revenue"]),
        reverse=True,
    )[:5]
    slow_moving_products = sorted(
        product_rows,
        key=lambda row: (row["units_sold"], row["revenue"]),
    )[:5]

    daily_revenue = _sum_sales_revenue(db, day_start, day_end)
    daily_expenses = _sum_expenses(db, day_start, day_end)
    monthly_revenue = _sum_sales_revenue(db, month_start, month_end)
    monthly_expenses = _sum_expenses(db, month_start, month_end)

    return {
        "total_revenue": total_revenue,
        "total_expenses": total_expenses,
        "estimated_gross_profit": estimated_gross_profit,
        "net_profit_after_expenses": money(estimated_gross_profit - total_expenses),
        "best_selling_products": best_selling_products,
        "slow_moving_products": slow_moving_products,
        "daily_summary": {
            "date": today.isoformat(),
            "revenue": daily_revenue,
            "expenses": daily_expenses,
            "net_after_expenses": money(daily_revenue - daily_expenses),
        },
        "monthly_summary": {
            "year": today.year,
            "month": today.month,
            "revenue": monthly_revenue,
            "expenses": monthly_expenses,
            "net_after_expenses": money(monthly_revenue - monthly_expenses),
        },
        "assumptions": [
            "Revenue is calculated from recorded sales only; predicted demand is excluded.",
            "Estimated gross profit uses each product's current cost price, which may differ from historical purchase cost.",
            "Dashboard totals include all recorded history.",
        ],
    }