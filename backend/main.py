from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import requests, os

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_methods=["*"], allow_headers=["*"])

ML_URL = os.getenv("ML_SERVICE_URL", "")  # empty = use mock

centres = [
    {"id": 1, "name": "Bhopal Mandi", "crop": "Wheat", "price": 2275, "capacity": 50},
    {"id": 2, "name": "Sehore Centre", "crop": "Soybean", "price": 4600, "capacity": 40},
]
bookings = []

class Booking(BaseModel):
    farmer_name: str
    phone: str
    centre_id: int
    slot_time: str

@app.get("/centres")
def get_centres():
    return centres

@app.post("/book")
def book(b: Booking):
    token = len(bookings) + 1
    record = {"token": token, "status": "Booked", **b.model_dump()}
    bookings.append(record)
    return record

@app.get("/bookings")
def get_bookings():
    return bookings

@app.get("/status/{token}")
def status(token: int):
    for r in bookings:
        if r["token"] == token:
            return r
    return {"error": "Not found"}

@app.put("/status/{token}/{new_status}")
def update_status(token: int, new_status: str):
    for r in bookings:
        if r["token"] == token:
            r["status"] = new_status
            return r
    return {"error": "Not found"}

@app.get("/predict-wait/{centre_id}")
def predict_wait(centre_id: int, hour: int = 11, day_of_week: int = 2):
    queue = sum(1 for b in bookings
                if b["centre_id"] == centre_id and b["status"] != "Payment Done")
    if ML_URL:
        try:
            r = requests.post(f"{ML_URL}/predict-wait", timeout=3, json={
                "centre_id": centre_id, "hour": hour,
                "day_of_week": day_of_week, "current_queue_length": queue})
            return r.json()
        except Exception:
            pass
    return {"predicted_wait_minutes": 10 + queue * 3, "crowd_level": "medium"}