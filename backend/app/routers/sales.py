"""Sales recording and retrieval endpoints."""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Inventory, Product, Sale
from app.schemas import SaleCreate, SaleResponse

router = APIRouter(prefix="/sales", tags=["Sales"])


@router.post("", response_model=SaleResponse, status_code=status.HTTP_201_CREATED)
def create_sale(payload: SaleCreate, db: Session = Depends(get_db)):
    """Record a sale and decrement inventory in the same transaction."""
    product = db.get(Product, payload.product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found.")

    inventory = (
        db.query(Inventory)
        .filter(Inventory.product_id == payload.product_id)
        .with_for_update()
        .first()
    )
    if inventory is None:
        raise HTTPException(status_code=409, detail="Product has no inventory record.")
    if inventory.quantity < payload.quantity:
        raise HTTPException(
            status_code=409,
            detail={
                "message": "Insufficient stock.",
                "available_quantity": inventory.quantity,
                "requested_quantity": payload.quantity,
            },
        )

    sale = Sale(
        product_id=payload.product_id,
        quantity=payload.quantity,
        unit_price=(
            payload.unit_price
            if payload.unit_price is not None
            else product.selling_price
        ),
    )
    inventory.quantity -= payload.quantity
    db.add(sale)
    db.commit()
    db.refresh(sale)
    return sale


@router.get("", response_model=list[SaleResponse])
def list_sales(
    product_id: int | None = Query(default=None, gt=0),
    db: Session = Depends(get_db),
):
    """Return sales history, optionally filtered by product."""
    query = db.query(Sale)
    if product_id is not None:
        query = query.filter(Sale.product_id == product_id)
    return query.order_by(Sale.sold_at.desc(), Sale.id.desc()).all()


@router.get("/products/{product_id}")
def product_sales(product_id: int, db: Session = Depends(get_db)):
    """Return total units and revenue recorded for one product."""
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found.")

    sales = db.query(Sale).filter(Sale.product_id == product_id).all()
    units_sold = sum(sale.quantity for sale in sales)
    revenue = sum(sale.quantity * sale.unit_price for sale in sales)

    return {
        "product_id": product.id,
        "product_name": product.name,
        "units_sold": units_sold,
        "revenue": round(revenue, 2),
        "sales_count": len(sales),
    }