"""Purchase-to-profit analysis endpoint."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Product
from app.schemas import PurchaseAnalysisRequest, PurchaseAnalysisResponse
from app.services.purchase_service import analyse_purchase

router = APIRouter(prefix="/purchase", tags=["Purchase Intelligence"])


@router.post("/analyse", response_model=PurchaseAnalysisResponse)
def analyse_purchase_request(
    payload: PurchaseAnalysisRequest,
    db: Session = Depends(get_db),
):
    """Return a purchase recommendation without changing stock or sales."""
    product = db.get(Product, payload.product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found.")

    try:
        result = analyse_purchase(**payload.model_dump())
    except ValueError as exc:
        # Defensive handling in case service validation changes independently
        # of request schema validation.
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    return result