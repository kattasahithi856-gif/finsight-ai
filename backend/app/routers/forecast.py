from fastapi import APIRouter, HTTPException

from app.schemas import (
    ForecastRequest,
    ForecastResponse,
)

from app.services.forecast_service import get_ml_predictions


router = APIRouter(
    prefix="/forecast",
    tags=["Forecast"]
)


@router.post("", response_model=ForecastResponse)
def generate_forecast(payload: ForecastRequest):

    try:
        predictions = get_ml_predictions(
            store_id=payload.store_id,
            item_id=payload.item_id,
            days=payload.days,
        )

        return {
            "store_id": payload.store_id,
            "item_id": payload.item_id,
            "predictions": [
                {
                    "date": prediction["date"],
                    "predicted_demand": prediction["predicted_demand"],
                }
                for prediction in predictions
            ],
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail=str(exc),
        ) from exc

    except (FileNotFoundError, ImportError) as exc:
        raise HTTPException(
            status_code=503,
            detail=str(exc),
        ) from exc