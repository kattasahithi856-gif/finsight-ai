"""Investment and estimated profitability calculations."""

from app.utils.calculations import money, profit_margin_percent, roi_percent


def calculate_purchase_profit(
    *,
    quantity: int,
    purchase_price: float,
    selling_price: float,
) -> dict[str, float]:
    """Estimate investment and profit if all purchased units are sold.

    This is a projection, not guaranteed profit. It assumes every unit is sold
    at the supplied selling price and excludes operating expenses, taxes,
    discounts, and other costs.
    """
    if quantity < 0:
        raise ValueError("Quantity cannot be negative.")
    if purchase_price < 0:
        raise ValueError("Purchase price cannot be negative.")
    if selling_price < 0:
        raise ValueError("Selling price cannot be negative.")

    investment = money(quantity * purchase_price)
    expected_revenue = money(quantity * selling_price)
    estimated_gross_profit = money(expected_revenue - investment)

    return {
        "total_investment": investment,
        "expected_sales_revenue": expected_revenue,
        "estimated_gross_profit": estimated_gross_profit,
        "profit_margin_percent": profit_margin_percent(
            expected_revenue,
            estimated_gross_profit,
        ),
        "roi_percent": roi_percent(investment, estimated_gross_profit),
    }