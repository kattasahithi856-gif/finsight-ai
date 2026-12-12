"""Supplier and supplier offer management endpoints."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Product, Supplier, SupplierProduct
from app.schemas import (
    SupplierComparisonRequest,
    SupplierCreate,
    SupplierProductCreate,
    SupplierResponse,
)
from app.services.supplier_service import compare_suppliers

router = APIRouter(prefix="/suppliers", tags=["Suppliers"])


@router.post("", response_model=SupplierResponse, status_code=status.HTTP_201_CREATED)
def create_supplier(payload: SupplierCreate, db: Session = Depends(get_db)):
    """Create a supplier."""
    supplier = Supplier(**payload.model_dump())
    db.add(supplier)
    db.commit()
    db.refresh(supplier)
    return supplier


@router.get("", response_model=list[SupplierResponse])
def list_suppliers(db: Session = Depends(get_db)):
    """Return suppliers in ID order."""
    return db.query(Supplier).order_by(Supplier.id).all()


@router.post("/{supplier_id}/products", status_code=status.HTTP_201_CREATED)
def add_supplier_product(
    supplier_id: int,
    payload: SupplierProductCreate,
    db: Session = Depends(get_db),
):
    """Associate a supplier with a product and its price/MOQ offer."""
    supplier = db.get(Supplier, supplier_id)
    if supplier is None:
        raise HTTPException(status_code=404, detail="Supplier not found.")

    product = db.get(Product, payload.product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found.")

    offer = SupplierProduct(
        supplier_id=supplier_id,
        **payload.model_dump(),
    )
    db.add(offer)
    try:
        db.commit()
        db.refresh(offer)
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This supplier already has an offer for the product.",
        ) from exc

    return {
        "id": offer.id,
        "supplier_id": offer.supplier_id,
        "product_id": offer.product_id,
        "unit_price": offer.unit_price,
        "minimum_order_quantity": offer.minimum_order_quantity,
    }


@router.get("/{supplier_id}/products")
def list_supplier_products(supplier_id: int, db: Session = Depends(get_db)):
    """List all product offers for one supplier."""
    supplier = db.get(Supplier, supplier_id)
    if supplier is None:
        raise HTTPException(status_code=404, detail="Supplier not found.")

    offers = (
        db.query(SupplierProduct)
        .options(joinedload(SupplierProduct.product))
        .filter(SupplierProduct.supplier_id == supplier_id)
        .order_by(SupplierProduct.product_id)
        .all()
    )
    return [
        {
            "product_id": offer.product_id,
            "product_name": offer.product.name,
            "unit_price": offer.unit_price,
            "minimum_order_quantity": offer.minimum_order_quantity,
        }
        for offer in offers
    ]


@router.post("/compare")
def compare_supplier_offers(
    payload: SupplierComparisonRequest,
    db: Session = Depends(get_db),
):
    """Compare product supplier offers for the requested quantity and budget."""
    product = db.get(Product, payload.product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found.")

    return compare_suppliers(
        db,
        product_id=payload.product_id,
        quantity=payload.quantity,
        budget=payload.budget,
        location=payload.location,
    )