import { useEffect, useState } from "react";
const API = "http://localhost:5000";
const STEPS = ["Booked", "Arrived", "Quality Check", "Weighed", "Payment Done"];

export default function Officer() {
  const [bookings, setBookings] = useState([]);

  const load = () =>
    fetch(`${API}/bookings`).then(r => r.json()).then(setBookings);

  useEffect(() => { load(); }, []);

  const update = async (token, status) => {
    await fetch(`${API}/status/${token}/${encodeURIComponent(status)}`, { method: "PUT" });
    load();
  };

  return (
    <div>
      <h2>Officer Dashboard</h2>
      <button onClick={load}>Refresh</button>
      {bookings.length === 0 && <div className="card">No bookings yet.</div>}
      {bookings.map(b => (
        <div className="card" key={b.token}>
          <h3>Token {b.token}: {b.farmer_name}</h3>
          <p>Phone: {b.phone} | Slot: {b.slot_time} | Centre ID: {b.centre_id}</p>
          <p>Status: <b>{b.status}</b></p>
          {STEPS.map(s => (
            <button key={s} onClick={() => update(b.token, s)}>{s}</button>
          ))}
        </div>
      ))}
    </div>
  );
}