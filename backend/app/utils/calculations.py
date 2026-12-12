"""Small reusable calculation helpers used by backend services."""

from math import isfinite


def money(value: float) -> float:
    """Round a monetary value to two decimal places."""
    return round(value + 1e-9, 2)


def safe_divide(numerator: float, denominator: float) -> float:
    """Divide safely, returning zero when the denominator is zero."""
    if denominator == 0:
        return 0.0
    return numerator / denominator


def profit_margin_percent(revenue: float, profit: float) -> float:
    """Return profit as a percentage of revenue."""
    if revenue <= 0:
        return 0.0
    return money((profit / revenue) * 100)


def roi_percent(investment: float, profit: float) -> float:
    """Return profit as a percentage of investment."""
    if investment <= 0:
        return 0.0
    return money((profit / investment) * 100)


def affordable_quantity(budget: float, unit_price: float) -> int:
    """Return the maximum whole units affordable within a nonnegative budget."""
    if not isfinite(budget) or not isfinite(unit_price):
        raise ValueError("Budget and unit price must be finite numbers.")
    if budget < 0:
        raise ValueError("Budget cannot be negative.")
    if unit_price <= 0:
        raise ValueError("Unit price must be greater than zero.")
    return int(budget // unit_price)