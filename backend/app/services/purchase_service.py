"""Purchase quantity optimization and purchase-to-profit analysis."""

from app.services.profit_service import calculate_purchase_profit
from app.utils.calculations import affordable_quantity, money


def analyse_purchase(
    *,
    product_id: int,
    predicted_demand: int,
    current_stock: int,
    safety_stock: int,
    purchase_price: float,
    selling_price: float,
    budget: float,
    minimum_order_quantity: int = 1,
) -> dict:
    """Calculate required, affordable, and recommended purchase quantities.

    Demand is a forecast supplied by the caller. It is not recorded as actual
    sales. The recommendation respects the budget and supplier MOQ.
    """
    if product_id <= 0:
        raise ValueError("Product ID must be positive.")
    if predicted_demand < 0 or current_stock < 0 or safety_stock < 0:
        raise ValueError("Demand, current stock, and safety stock cannot be negative.")
    if purchase_price <= 0:
        raise ValueError("Purchase price must be greater than zero.")
    if selling_price < 0:
        raise ValueError("Selling price cannot be negative.")
    if budget < 0:
        raise ValueError("Budget cannot be negative.")
    if minimum_order_quantity < 1:
        raise ValueError("Minimum order quantity must be at least 1.")

    required_stock = predicted_demand + safety_stock
    required_quantity = max(0, required_stock - current_stock)
    max_affordable = affordable_quantity(budget, purchase_price)

    # Meet MOQ only if the MOQ fits the available budget. Otherwise do not
    # recommend a purchase that violates either the budget or supplier MOQ.
    if required_quantity == 0:
        recommended_quantity = 0
        recommendation = "Stock already covers predicted demand and safety stock."
    elif max_affordable < minimum_order_quantity:
        recommended_quantity = 0
        recommendation = (
            "Budget cannot cover the supplier minimum order quantity; "
            "increase the budget or choose another supplier."
        )
    else:
        target_quantity = max(required_quantity, minimum_order_quantity)
        recommended_quantity = min(target_quantity, max_affordable)

        if recommended_quantity < required_quantity:
            recommendation = (
                "Recommended quantity is limited by the budget and will not "
                "fully cover predicted demand plus safety stock."
            )
        elif recommended_quantity > required_quantity:
            recommendation = (
                "Supplier MOQ is above the required quantity; the recommendation "
                "meets the MOQ while staying within budget."
            )
        else:
            recommendation = "Recommended quantity covers required stock within budget."

    profit = calculate_purchase_profit(
        quantity=recommended_quantity,
        purchase_price=purchase_price,
        selling_price=selling_price,
    )
    total_investment = profit["total_investment"]

    return {
        "product_id": product_id,
        "required_stock": required_stock,
        "required_quantity": required_quantity,
        "affordable_quantity": max_affordable,
        "recommended_quantity": recommended_quantity,
        "minimum_order_quantity": minimum_order_quantity,
        **profit,
        "remaining_budget": money(budget - total_investment),
        "recommendation": recommendation,
        "assumptions": [
            "Predicted demand is an estimate supplied to the API; it is not recorded as actual sales.",
            "Required stock equals predicted demand plus safety stock.",
            "The recommendation uses whole units and does not exceed the available budget.",
            "Estimated revenue and gross profit assume every recommended unit sells at the supplied selling price.",
            "Profit estimates exclude operating expenses, taxes, discounts, and unsold inventory.",
        ],
    }