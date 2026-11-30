from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import requests, os, sqlite3
from datetime import datetime

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_methods=["*"], allow_headers=["*"])

ML_URL = os.getenv("ML_SERVICE_URL", "")
DB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "procurement.db")
STATUSES = ["Booked", "Arrived", "Quality Check", "Weighed", "Payment Done"]
SLOTS = ["09:00-10:00", "10:00-11:00", "11:00-12:00", "14:00-15:00"]


def rows(q, args=()):
    c = sqlite3.connect(DB)
    c.row_factory = sqlite3.Row
    r = [dict(x) for x in c.execute(q, args).fetchall()]
    c.close()
    return r


def run(q, args=()):
    c = sqlite3.connect(DB)
    cur = c.execute(q, args)
    c.commit()
    last = cur.lastrowid
    c.close()
    return last


def init():
    run("""CREATE TABLE IF NOT EXISTS centres(
        id INTEGER PRIMARY KEY, name TEXT, crop TEXT, price INTEGER,
        capacity INTEGER, open_from TEXT, open_to TEXT, is_open INTEGER)""")
    run("""CREATE TABLE IF NOT EXISTS bookings(
        token INTEGER PRIMARY KEY AUTOINCREMENT, farmer_name TEXT, phone TEXT,
        centre_id INTEGER, slot_time TEXT, status TEXT, created_at TEXT)""")
    run("""CREATE TABLE IF NOT EXISTS notifications(
        id INTEGER PRIMARY KEY AUTOINCREMENT, token INTEGER, phone TEXT,
        message TEXT, created_at TEXT)""")
    if rows("SELECT COUNT(*) n FROM centres")[0]["n"] == 0:
        seed = [
            (1, "Bhopal Mandi", "Wheat", 2275, 50, "2026-12-01", "2027-01-31", 1),
            (2, "Sehore Centre", "Soybean", 4600, 40, "2026-12-01", "2027-01-10", 1),
            (3, "Vidisha Mandi", "Gram (Chana)", 5440, 30, "2026-12-05", "2027-02-15", 1),
        ]
        for s in seed:
            run("INSERT INTO centres VALUES(?,?,?,?,?,?,?,?)", s)


init()


def notify(token, phone, message):
    run("INSERT INTO notifications(token,phone,message,created_at) VALUES(?,?,?,?)",
        (token, phone, message, datetime.now().strftime("%H:%M:%S")))


def active_queue(centre_id):
    return rows("SELECT COUNT(*) n FROM bookings WHERE centre_id=? AND status!='Payment Done'",
                (centre_id,))[0]["n"]


def predict(centre_id, hour, dow, queue):
    if ML_URL:
        try:
            r = requests.post(f"{ML_URL}/predict-wait", timeout=3, json={
                "centre_id": centre_id, "hour": hour,
                "day_of_week": dow, "current_queue_length": queue})
            r.raise_for_status()
            out = r.json()
            out["source"] = "ml"
            return out
        except Exception:
            pass
    m = 10 + queue * 3
    level = "low" if m < 30 else "medium" if m < 90 else "high"
    return {"predicted_wait_minutes": m, "crowd_level": level, "source": "fallback"}


class Booking(BaseModel):
    farmer_name: str
    phone: str
    centre_id: int
    slot_time: str


@app.get("/centres")
def get_centres():
    out = rows("SELECT * FROM centres")
    for c in out:
        c["active_queue"] = active_queue(c["id"])
    return out


@app.put("/centres/{centre_id}/toggle")
def toggle_centre(centre_id: int):
    run("UPDATE centres SET is_open = 1 - is_open WHERE id=?", (centre_id,))
    return rows("SELECT * FROM centres WHERE id=?", (centre_id,))[0]


@app.post("/book")
def book(b: Booking):
    found = rows("SELECT * FROM centres WHERE id=?", (b.centre_id,))
    if not found:
        raise HTTPException(404, "Centre not found")
    centre = found[0]
    if not centre["is_open"]:
        raise HTTPException(400, "This centre is currently closed")
    if b.slot_time not in SLOTS:
        raise HTTPException(400, "Invalid slot")
    used = rows("""SELECT COUNT(*) n FROM bookings
                   WHERE centre_id=? AND slot_time=? AND status!='Payment Done'""",
                (b.centre_id, b.slot_time))[0]["n"]
    if used >= centre["capacity"] // 2:
        raise HTTPException(400, "This slot is full. Please choose another slot.")
    token = run("""INSERT INTO bookings(farmer_name,phone,centre_id,slot_time,status,created_at)
                   VALUES(?,?,?,?,?,?)""",
                (b.farmer_name, b.phone, b.centre_id, b.slot_time, "Booked",
                 datetime.now().isoformat()))
    notify(token, b.phone,
           f"Booking confirmed. Token {token}, {centre['name']}, slot {b.slot_time}.")
    return rows("SELECT * FROM bookings WHERE token=?", (token,))[0]


@app.get("/bookings")
def get_bookings():
    return rows("SELECT * FROM bookings ORDER BY token DESC")


@app.get("/status/{token}")
def status(token: int):
    r = rows("SELECT * FROM bookings WHERE token=?", (token,))
    if not r:
        raise HTTPException(404, "Not found")
    return r[0]


@app.put("/status/{token}/{new_status}")
def update_status(token: int, new_status: str):
    if new_status not in STATUSES:
        raise HTTPException(400, "Invalid status")
    r = rows("SELECT * FROM bookings WHERE token=?", (token,))
    if not r:
        raise HTTPException(404, "Not found")
    run("UPDATE bookings SET status=? WHERE token=?", (new_status, token))
    notify(token, r[0]["phone"], f"Token {token}: status updated to {new_status}.")
    return rows("SELECT * FROM bookings WHERE token=?", (token,))[0]


@app.get("/predict-wait/{centre_id}")
def predict_wait(centre_id: int, hour: int = 11, day_of_week: int = 2):
    return predict(centre_id, hour, day_of_week, active_queue(centre_id))


@app.get("/recommend/{centre_id}")
def recommend(centre_id: int):
    found = rows("SELECT * FROM centres WHERE id=?", (centre_id,))
    if not found:
        raise HTTPException(404, "Centre not found")
    cap = found[0]["capacity"] // 2
    dow = datetime.now().weekday()
    slots = []
    for s in SLOTS:
        n = rows("""SELECT COUNT(*) n FROM bookings
                    WHERE centre_id=? AND slot_time=? AND status!='Payment Done'""",
                 (centre_id, s))[0]["n"]
        p = predict(centre_id, int(s[:2]), dow, n)
        slots.append({"slot": s, "slots_left": cap - n,
                      "predicted_wait_minutes": p["predicted_wait_minutes"],
                      "crowd_level": p["crowd_level"]})
    available = [x for x in slots if x["slots_left"] > 0]
    best = min(available, key=lambda x: x["predicted_wait_minutes"])["slot"] if available else None
    return {"centre_id": centre_id, "slots": slots, "best_slot": best}


@app.get("/notifications")
def notifications(token: int | None = None):
    if token is not None:
        return rows("SELECT * FROM notifications WHERE token=? ORDER BY id DESC", (token,))
    return rows("SELECT * FROM notifications ORDER BY id DESC LIMIT 15")


@app.get("/stats")
def stats():
    per_centre = rows("""SELECT c.name, COUNT(b.token) total,
                         COALESCE(SUM(CASE WHEN b.status!='Payment Done' THEN 1 ELSE 0 END),0) active
                         FROM centres c LEFT JOIN bookings b ON b.centre_id=c.id GROUP BY c.id""")
    by_status = {s: 0 for s in STATUSES}
    for r in rows("SELECT status, COUNT(*) n FROM bookings GROUP BY status"):
        by_status[r["status"]] = r["n"]
    total = sum(by_status.values())
    return {"total": total, "completed": by_status["Payment Done"],
            "active": total - by_status["Payment Done"],
            "per_centre": per_centre, "by_status": by_status}