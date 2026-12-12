
from datetime import datetime, timedelta

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models import (
    Expense,
    Inventory,
    Product,
    Sale,
    Supplier,
    SupplierProduct,
)


def get_business_context(db: Session) -> dict:
    """Collect a snapshot of the business from the database."""

    thirty_days_ago = datetime.utcnow() - timedelta(days=30)

    # 1. Product and inventory information
    products = db.query(Product).all()

    product_data = []

    for product in products:
        current_stock = (
            product.inventory.quantity
            if product.inventory
            else 0
        )

        product_data.append({
            "name": product.name,
            "category": product.category,
            "cost_price": product.cost_price,
            "selling_price": product.selling_price,
            "current_stock": current_stock,
            "reorder_level": product.reorder_level,
            "low_stock": current_stock <= product.reorder_level,
        })

    # 2. Sales during the last 30 days
    sales_summary = (
        db.query(
            func.sum(Sale.quantity).label("units_sold"),
            func.sum(Sale.quantity * Sale.unit_price).label("revenue"),
        )
        .filter(Sale.sold_at >= thirty_days_ago)
        .first()
    )

    units_sold = sales_summary.units_sold or 0
    revenue = sales_summary.revenue or 0.0

    # 3. Product-wise sales performance
    product_sales = (
        db.query(
            Product.name,
            func.sum(Sale.quantity).label("quantity_sold"),
            func.sum(Sale.quantity * Sale.unit_price).label("revenue"),
        )
        .join(Sale, Sale.product_id == Product.id)
        .filter(Sale.sold_at >= thirty_days_ago)
        .group_by(Product.id, Product.name)
        .all()
    )

    performance = []

    for sale in product_sales:
        performance.append({
            "product": sale.name,
            "quantity_sold": sale.quantity_sold or 0,
            "revenue": round(sale.revenue or 0.0, 2),
        })

    # 4. Business expenses during the last 30 days
    total_expenses = (
        db.query(func.sum(Expense.amount))
        .filter(Expense.incurred_at >= thirty_days_ago)
        .scalar()
        or 0.0
    )

    # 5. Supplier information
    supplier_products = (
        db.query(SupplierProduct, Supplier, Product)
        .join(Supplier, SupplierProduct.supplier_id == Supplier.id)
        .join(Product, SupplierProduct.product_id == Product.id)
        .all()
    )

    supplier_data = []

    for offer, supplier, product in supplier_products:
        supplier_data.append({
            "supplier": supplier.name,
            "location": supplier.location,
            "product": product.name,
            "unit_price": offer.unit_price,
            "minimum_order_quantity": offer.minimum_order_quantity,
        })

    # 6. Estimated gross profit using current product cost prices
    estimated_gross_profit = 0.0

    for sale in db.query(Sale).filter(
        Sale.sold_at >= thirty_days_ago
    ).all():
        estimated_gross_profit += (
            sale.unit_price - sale.product.cost_price
        ) * sale.quantity

    estimated_net_profit = estimated_gross_profit - total_expenses

    return {
        "period": "Last 30 days",
        "sales": {
            "units_sold": units_sold,
            "revenue": round(revenue, 2),
            "product_performance": performance,
        },
        "expenses": {
            "total": round(total_expenses, 2),
        },
        "profit": {
            "estimated_gross_profit": round(
                estimated_gross_profit, 2
            ),
            "estimated_net_profit": round(
                estimated_net_profit, 2
            ),
        },
        "inventory": {
            "total_products": len(products),
            "low_stock_products": [
                product for product in product_data
                if product["low_stock"]
            ],
            "products": product_data,
        },
        "suppliers": supplier_data,
    }
