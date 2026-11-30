from fastapi import FastAPI
from pydantic import BaseModel
import joblib, pandas as pd

app = FastAPI()
model = joblib.load("model.pkl")

class Req(BaseModel):
    centre_id: int
    hour: int
    day_of_week: int
    current_queue_length: int

@app.post("/predict-wait")
def predict(r: Req):
    X = pd.DataFrame([{
        "centre_id": r.centre_id, "hour": r.hour,
        "day_of_week": r.day_of_week, "queue_length": r.current_queue_length}])
    minutes = int(model.predict(X)[0])
    level = "low" if minutes < 30 else "medium" if minutes < 90 else "high"
    return {"predicted_wait_minutes": minutes, "crowd_level": level}