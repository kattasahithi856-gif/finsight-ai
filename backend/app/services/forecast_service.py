"""Connect the backend to the trained ML demand predictor."""

import importlib.util
import sys
from functools import lru_cache
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[3]
PREDICTOR_PATH = PROJECT_ROOT / "ML" / "predictor.py"


@lru_cache(maxsize=1)
def load_predictor():
    """Load the ML predictor once, when the first forecast is requested."""

    if not PREDICTOR_PATH.exists():
        raise FileNotFoundError(
            f"ML predictor not found: {PREDICTOR_PATH}"
        )

    spec = importlib.util.spec_from_file_location(
        "finsight_ml_predictor",
        PREDICTOR_PATH,
    )

    if spec is None or spec.loader is None:
        raise ImportError("Could not load the ML predictor.")

    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)

    return module.predict_demand


def get_ml_predictions(store_id: int, item_id: int, days: int = 7):
    """Generate demand predictions using the trained ML model."""

    predict_demand = load_predictor()

    return predict_demand(
        store_id=store_id,
        item_id=item_id,
        days=days,
    )