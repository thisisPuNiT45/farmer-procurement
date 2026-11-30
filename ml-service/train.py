import numpy as np, pandas as pd, joblib
from sklearn.ensemble import RandomForestRegressor

np.random.seed(42)
n = 3000
df = pd.DataFrame({
    "centre_id": np.random.randint(1, 4, n),
    "hour": np.random.randint(8, 18, n),
    "day_of_week": np.random.randint(0, 7, n),
    "queue_length": np.random.randint(0, 80, n),
})
peak = df["hour"].between(10, 13).astype(int) * 15
df["wait_minutes"] = df["queue_length"] * 3 + peak + np.random.randint(-5, 10, n)
df["wait_minutes"] = df["wait_minutes"].clip(lower=5)

X = df[["centre_id", "hour", "day_of_week", "queue_length"]]
model = RandomForestRegressor(n_estimators=100, random_state=42)
model.fit(X, df["wait_minutes"])
joblib.dump(model, "model.pkl")
print("Model saved")