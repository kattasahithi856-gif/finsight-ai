"""Inventory viewing and stock adjustment endpoints."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Inventory, Product, Purchase, Supplier
from app.schemas import InventoryResponse, InventoryUpdate

router = APIRouter(prefix="/inventory", tags=["Inventory"])


@router.get("", response_model=list[InventoryResponse])
def list_inventory(db: Session = Depends(get_db)):
    """Return the current stock record for each product."""
    return db.query(Inventory).order_by(Inventory.product_id).all()


@router.get("/low-stock")
def list_low_stock(db: Session = Depends(get_db)):
    """List products whose stock is at or below their reorder level."""
    rows = (
        db.query(Inventory, Product)
        .join(Product, Inventory.product_id == Product.id)
        .filter(Inventory.quantity <= Product.reorder_level)
        .order_by(Inventory.quantity, Product.name)
        .all()
    )
    return [
        {
            "inventory_id": inventory.id,
            "product_id": product.id,
            "product_name": product.name,
            "quantity": inventory.quantity,
            "reorder_level": product.reorder_level,
        }
        for inventory, product in rows
    ]


@router.put("/{inventory_id}", response_model=InventoryResponse)
def update_inventory(
    inventory_id: int,
    payload: InventoryUpdate,
    db: Session = Depends(get_db),
):
    """Set an inventory row's absolute quantity."""
    inventory = db.get(Inventory, inventory_id)
    if inventory is None:
        raise HTTPException(status_code=404, detail="Inventory record not found.")

    inventory.quantity = payload.quantity
    db.commit()
    db.refresh(inventory)
    return inventory


@router.post(
    "/{product_id}/receive",
    status_code=status.HTTP_201_CREATED,
)
def receive_stock(
    product_id: int,
    quantity: int,
    unit_cost: float,
    supplier_id: int | None = None,
    db: Session = Depends(get_db),
):
    """Record a completed stock purchase and increase inventory atomically."""
    if quantity <= 0:
        raise HTTPException(status_code=422, detail="Quantity must be greater than zero.")
    if unit_cost < 0:
        raise HTTPException(status_code=422, detail="Unit cost cannot be negative.")

    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found.")

    inventory = (
        db.query(Inventory)
        .filter(Inventory.product_id == product_id)
        .with_for_update()
        .first()
    )
    if inventory is None:
        inventory = Inventory(product_id=product_id, quantity=0)
        db.add(inventory)
        db.flush()

    supplier = None
    if supplier_id is not None:
        supplier = db.get(Supplier, supplier_id)
        if supplier is None:
            raise HTTPException(status_code=404, detail="Supplier not found.")

    purchase = Purchase(
        product_id=product_id,
        supplier_id=supplier.id if supplier else None,
        quantity=quantity,
        unit_cost=unit_cost,
    )
    inventory.quantity += quantity
    db.add(purchase)
    db.commit()
    db.refresh(inventory)
    db.refresh(purchase)

    return {
        "purchase_id": purchase.id,
        "product_id": product_id,
        "quantity_received": quantity,
        "new_stock_quantity": inventory.quantity,
        "unit_cost": purchase.unit_cost,
        "supplier_id": purchase.supplier_id,
        "purchased_at": purchase.purchased_at,
    }