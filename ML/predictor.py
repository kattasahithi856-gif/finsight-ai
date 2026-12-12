
import os
import joblib
import pandas as pd
import numpy as np

from datetime import datetime, timedelta

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_PATH = os.path.join(
    BASE_DIR,
    "model_artifacts",
    "bizpilot_sales_model.pkl"
)

HISTORY_PATH = os.path.join(
    BASE_DIR,
    "model_artifacts",
    "sales_history.csv"
)

# Load trained model
model = joblib.load(MODEL_PATH)

# Load historical sales
history_df = pd.read_csv(HISTORY_PATH)

history_df['date'] = pd.to_datetime(
    history_df['date']
)


def predict_demand(store_id, item_id, days=7):

    if days <= 0:
        raise ValueError("Days must be positive.")

    # Select historical records for requested product/store
    records = history_df[
        (history_df['store'] == store_id) &
        (history_df['item'] == item_id)
    ].sort_values('date')

    if len(records) < 30:
        raise ValueError(
            "At least 30 historical records are required."
        )

    past_sales = records['sales'].tolist()

    last_date = records['date'].max()

    predictions = []

    # Generate predictions one day at a time
    for i in range(1, days + 1):

        prediction_date = (
            last_date + timedelta(days=i)
        )

        # Generate the same features used during training
        features = pd.DataFrame([{
            'store': store_id,
            'item': item_id,
            'year': prediction_date.year,
            'month': prediction_date.month,
            'day': prediction_date.day,
            'day_of_week': prediction_date.weekday(),
            'is_weekend': int(
                prediction_date.weekday() >= 5
            ),
            'lag_1': past_sales[-1],
            'lag_7': past_sales[-7],
            'lag_30': past_sales[-30],
            'rolling_mean_7': np.mean(
                past_sales[-7:]
            ),
            'rolling_mean_30': np.mean(
                past_sales[-30:]
            )
        }])

        # Predict sales
        predicted_sales = float(
            model.predict(features)[0]
        )

        # Keep the prediction non-negative
        predicted_sales = max(0, predicted_sales)

        predictions.append({
            'store_id': int(store_id),
            'item_id': int(item_id),
            'date': prediction_date.strftime('%Y-%m-%d'),
            'predicted_demand': int(
                round(predicted_sales)
            )
        })

        # Update temporary history for next day's prediction
        past_sales.append(predicted_sales)

    return predictions
