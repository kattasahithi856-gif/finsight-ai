"""Supplier offer comparison and ranking."""

from sqlalchemy.orm import Session

from app.models import SupplierProduct
from app.utils.calculations import money


def compare_suppliers(
    db: Session,
    *,
    product_id: int,
    quantity: int,
    budget: float,
    location: str | None = None,
) -> list[dict]:
    """Return supplier offers for a product, ranked by suitability.

    A supplier is eligible for the requested quantity only when the requested
    quantity meets its MOQ and the order cost fits the budget. Location matches
    are preferred when a location is supplied, then lower unit price is preferred.
    """
    if product_id <= 0:
        raise ValueError("Product ID must be positive.")
    if quantity <= 0:
        raise ValueError("Quantity must be positive.")
    if budget < 0:
        raise ValueError("Budget cannot be negative.")

    offers = (
        db.query(SupplierProduct)
        .filter(SupplierProduct.product_id == product_id)
        .all()
    )

    results: list[dict] = []
    normalized_location = location.strip().casefold() if location else None

    for offer in offers:
        supplier = offer.supplier
        meets_moq = quantity >= offer.minimum_order_quantity
        total_cost = money(quantity * offer.unit_price)
        within_budget = total_cost <= budget
        eligible = meets_moq and within_budget
        location_match = bool(
            normalized_location
            and normalized_location in supplier.location.casefold()
        )

        if eligible:
            recommendation = "Suitable for the requested quantity and budget."
        elif not meets_moq and not within_budget:
            recommendation = "Requested quantity is below MOQ and total cost exceeds budget."
        elif not meets_moq:
            recommendation = "Requested quantity is below this supplier's MOQ."
        else:
            recommendation = "Total cost exceeds the available budget."

        results.append(
            {
                "supplier_id": supplier.id,
                "supplier_name": supplier.name,
                "location": supplier.location,
                "unit_price": money(offer.unit_price),
                "minimum_order_quantity": offer.minimum_order_quantity,
                "requested_quantity": quantity,
                "recommended_quantity": quantity if eligible else 0,
                "total_cost": total_cost,
                "within_budget": within_budget,
                "meets_moq": meets_moq,
                "recommendation": recommendation,
                "_eligible": eligible,
                "_location_match": location_match,
            }
        )

    results.sort(
        key=lambda item: (
            not item["_eligible"],
            not item["_location_match"],
            item["unit_price"],
            item["supplier_name"].casefold(),
        )
    )

    # Internal ranking flags should not become part of the API response.
    for item in results:
        item.pop("_eligible")
        item.pop("_location_match")

    return results