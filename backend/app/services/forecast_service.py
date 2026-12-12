"""Replaceable interface for demand predictions supplied by another module."""

from dataclasses import dataclass
from datetime import datetime, timezone


@dataclass(frozen=True)
class DemandPrediction:
    """A forecast value with metadata about its source and generation time."""

    product_id: int
    predicted_demand: int
    source: str
    generated_at: datetime


class SampleForecastProvider:
    """Accept sample predictions supplied by a caller.

    This provider does not train a model or infer demand. Replace this class
    with an adapter to Member 1's model output when that interface is ready.
    """

    def get_prediction(
        self,
        *,
        product_id: int,
        predicted_demand: int,
        source: str = "manual_sample",
    ) -> DemandPrediction:
        if product_id <= 0:
            raise ValueError("Product ID must be positive.")
        if predicted_demand < 0:
            raise ValueError("Predicted demand cannot be negative.")
        if not source.strip():
            raise ValueError("Prediction source cannot be empty.")

        return DemandPrediction(
            product_id=product_id,
            predicted_demand=predicted_demand,
            source=source.strip(),
            generated_at=datetime.now(timezone.utc),
        )


def get_sample_prediction(
    *,
    product_id: int,
    predicted_demand: int,
    source: str = "manual_sample",
) -> DemandPrediction:
    """Convenience function used by API integration code."""
    provider = SampleForecastProvider()
    return provider.get_prediction(
        product_id=product_id,
        predicted_demand=predicted_demand,
        source=source,
    )