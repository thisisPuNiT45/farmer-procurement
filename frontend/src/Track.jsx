import { useState } from "react";
const API = "http://localhost:5000";
const STEPS = ["Booked", "Arrived", "Quality Check", "Weighed", "Payment Done"];

export default function Track() {
  const [token, setToken] = useState("");
  const [data, setData] = useState(null);

  const check = async () => {
    const res = await fetch(`${API}/status/${token}`);
    setData(await res.json());
  };

  const current = data ? STEPS.indexOf(data.status) : -1;

  return (
    <div>
      <h2>Track Your Procurement Status</h2>
      <div className="card">
        <input placeholder="Enter token number" value={token}
               onChange={e => setToken(e.target.value)} />
        <button onClick={check}>Check Status</button>
      </div>

      {data && data.error && <div className="card">Token not found.</div>}

      {data && !data.error && (
        <div className="card">
          <h3>{data.farmer_name} (Token {data.token})</h3>
          <p>Slot: {data.slot_time}</p>
          <div className="steps">
            {STEPS.map((s, i) => (
              <div key={s} className={`step ${i <= current ? "done" : ""}`}>{s}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}