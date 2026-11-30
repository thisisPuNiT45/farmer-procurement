import { useEffect, useState } from "react";
const API = "http://localhost:5000";

export default function Farmer() {
  const [centres, setCentres] = useState([]);
  const [waits, setWaits] = useState({});
  const [form, setForm] = useState({
    farmer_name: "", phone: "", centre_id: 1, slot_time: "10:00-11:00",
  });
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetch(`${API}/centres`).then(r => r.json()).then(data => {
      setCentres(data);
      data.forEach(c =>
        fetch(`${API}/predict-wait/${c.id}`).then(r => r.json())
          .then(w => setWaits(prev => ({ ...prev, [c.id]: w })))
      );
    });
  }, []);

  const submit = async () => {
    if (!form.farmer_name || !form.phone) return alert("Fill name and phone");
    const res = await fetch(`${API}/book`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, centre_id: Number(form.centre_id) }),
    });
    setResult(await res.json());
  };

  return (
    <div>
      <h2>Procurement Centres</h2>
      {centres.map(c => (
        <div className="card" key={c.id}>
          <h3>{c.name}</h3>
          <p>Crop: {c.crop} | MSP: ₹{c.price}/quintal | Capacity: {c.capacity}</p>
          {waits[c.id] && (
            <p>
              Predicted wait: <b>{waits[c.id].predicted_wait_minutes} min</b>{" "}
              <span className={`badge ${waits[c.id].crowd_level}`}>
                {waits[c.id].crowd_level}
              </span>
            </p>
          )}
        </div>
      ))}

      <h2>Book a Slot</h2>
      <div className="card">
        <input placeholder="Farmer name" value={form.farmer_name}
               onChange={e => setForm({ ...form, farmer_name: e.target.value })} />
        <input placeholder="Phone number" value={form.phone}
               onChange={e => setForm({ ...form, phone: e.target.value })} />
        <select value={form.centre_id}
                onChange={e => setForm({ ...form, centre_id: e.target.value })}>
          {centres.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={form.slot_time}
                onChange={e => setForm({ ...form, slot_time: e.target.value })}>
          <option>09:00-10:00</option><option>10:00-11:00</option>
          <option>11:00-12:00</option><option>14:00-15:00</option>
        </select>
        <button onClick={submit}>Book Slot</button>
      </div>

      {result && (
        <div className="card">
          <h3>✅ Booking confirmed!</h3>
          <p>Your token number: <b style={{ fontSize: 28 }}>{result.token}</b></p>
          <p>Save this number to track your status.</p>
        </div>
      )}
    </div>
  );
}