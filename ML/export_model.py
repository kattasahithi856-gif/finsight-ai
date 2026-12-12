
import pandas as pd
import numpy as np
import joblib
import os

from sklearn.ensemble import RandomForestRegressor

# Get ML folder location
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DATA_PATH = os.path.join(BASE_DIR, "data", "train.csv")
MODEL_DIR = os.path.join(BASE_DIR, "model_artifacts")

os.makedirs(MODEL_DIR, exist_ok=True)

# Load original training data
train_df = pd.read_csv(DATA_PATH)

# Date preprocessing
train_df['date'] = pd.to_datetime(train_df['date'])

train_df = train_df.sort_values(
    by=['date', 'store', 'item']
).reset_index(drop=True)

# Date features
train_df['year'] = train_df['date'].dt.year
train_df['month'] = train_df['date'].dt.month
train_df['day'] = train_df['date'].dt.day

train_df['day_of_week'] = (
    train_df['date'].dt.dayofweek
)

train_df['is_weekend'] = (
    train_df['day_of_week'] >= 5
).astype(int)

# Create lag features
model_df = train_df.sort_values(
    by=['store', 'item', 'date']
).copy()

grouped = model_df.groupby(
    ['store', 'item']
)['sales']

model_df['lag_1'] = grouped.shift(1)
model_df['lag_7'] = grouped.shift(7)
model_df['lag_30'] = grouped.shift(30)

model_df['rolling_mean_7'] = (
    model_df.groupby(['store', 'item'])['sales']
    .transform(lambda x: x.shift(1).rolling(7).mean())
)

model_df['rolling_mean_30'] = (
    model_df.groupby(['store', 'item'])['sales']
    .transform(lambda x: x.shift(1).rolling(30).mean())
)

# Remove missing lag records
model_df = model_df.dropna().reset_index(drop=True)

# Model features
features = [
    'store', 'item', 'year', 'month', 'day',
    'day_of_week', 'is_weekend',
    'lag_1', 'lag_7', 'lag_30',
    'rolling_mean_7', 'rolling_mean_30'
]

X_full = model_df[features]
y_full = model_df['sales']

# Train final model
final_model = RandomForestRegressor(
    n_estimators=50,
    max_depth=20,
    min_samples_leaf=2,
    random_state=42,
    n_jobs=-1
)

final_model.fit(X_full, y_full)

# Save trained model
model_path = os.path.join(
    MODEL_DIR,
    "bizpilot_sales_model.pkl"
)

joblib.dump(final_model, model_path)

# Save original historical sales
history_path = os.path.join(
    MODEL_DIR,
    "sales_history.csv"
)

train_df[
    ['date', 'store', 'item', 'sales']
].to_csv(history_path, index=False)

print("ML Model Export Completed!")
print("Model saved:", model_path)
print("Historical data saved:", history_path)
