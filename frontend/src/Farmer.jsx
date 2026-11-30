import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
const API = "http://localhost:5000";

export default function Farmer({ t }) {
  const [centres, setCentres] = useState([]);
  const [recs, setRecs] = useState({});
  const [waits, setWaits] = useState({});
  const [form, setForm] = useState({
    farmer_name: "", phone: "", centre_id: 1, slot_time: "10:00-11:00",
  });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    const cs = await (await fetch(`${API}/centres`)).json();
    setCentres(cs);
    cs.forEach(c => {
      fetch(`${API}/recommend/${c.id}`).then(r => r.json())
        .then(d => setRecs(p => ({ ...p, [c.id]: d })));
      fetch(`${API}/predict-wait/${c.id}`).then(r => r.json())
        .then(d => setWaits(p => ({ ...p, [c.id]: d })));
    });
  };
  useEffect(() => { load(); }, []);

  const submit = async () => {
    setError("");
    if (!form.farmer_name || !form.phone) return setError(t.fillAll);
    const res = await fetch(`${API}/book`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, centre_id: Number(form.centre_id) }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.detail || "Error");
    setResult(data);
    load();
  };

  const slots = recs[form.centre_id]?.slots || [];

  return (
    <div>
      <h2>{t.centres}</h2>
      {centres.map(c => {
        const rec = recs[c.id];
        const w = waits[c.id];
        return (
          <div className="card" key={c.id}>
            <h3>
              {c.name}{" "}
              <span className={`badge ${c.is_open ? "open" : "closed"}`}>
                {c.is_open ? t.open : t.closed}
              </span>
            </h3>
            <p>{t.crop}: {c.crop} | {t.msp}: ₹{c.price}{t.perQ}</p>
            <p>{t.schedule}: {c.open_from} → {c.open_to}</p>
            {w && (
              <p>
                {t.predicted}: <b>{w.predicted_wait_minutes} {t.min}</b>{" "}
                <span className={`badge ${w.crowd_level}`}>{t[w.crowd_level]}</span>{" "}
                <small>({t.ai})</small>
              </p>
            )}
            {rec && (
              <table className="slot-table">
                <thead>
                  <tr><th>{t.slotCol}</th><th>{t.waitCol}</th><th>{t.leftCol}</th></tr>
                </thead>
                <tbody>
                  {rec.slots.map(s => (
                    <tr key={s.slot} className={s.slot === rec.best_slot ? "best" : ""}>
                      <td>{s.slot === rec.best_slot ? "⭐ " : ""}{s.slot}</td>
                      <td>
                        {s.predicted_wait_minutes} {t.min}{" "}
                        <span className={`badge ${s.crowd_level}`}>{t[s.crowd_level]}</span>
                      </td>
                      <td>{s.slots_left > 0 ? s.slots_left : t.full}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {rec?.best_slot && <p>⭐ {t.bestTime}: <b>{rec.best_slot}</b></p>}
          </div>
        );
      })}

      <h2>{t.bookTitle}</h2>
      <div className="card">
        <input placeholder={t.name} value={form.farmer_name}
               onChange={e => setForm({ ...form, farmer_name: e.target.value })} />
        <input placeholder={t.phone} value={form.phone}
               onChange={e => setForm({ ...form, phone: e.target.value })} />
        <select value={form.centre_id}
                onChange={e => setForm({ ...form, centre_id: e.target.value })}>
          {centres.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={form.slot_time}
                onChange={e => setForm({ ...form, slot_time: e.target.value })}>
          {(slots.length ? slots : [{ slot: "10:00-11:00", slots_left: 1 }]).map(s => (
            <option key={s.slot} value={s.slot} disabled={s.slots_left <= 0}>
              {s.slot} ({s.slots_left > 0 ? `${s.slots_left} ${t.slotsLeft}` : t.full})
            </option>
          ))}
        </select>
        <button onClick={submit}>{t.bookBtn}</button>
        {error && <p className="err">{error}</p>}
      </div>

      {result && (
        <div className="card token-box">
          <div>
            <h3>✅ {t.confirmed}</h3>
            <p>{t.yourToken}: <b style={{ fontSize: 28 }}>{result.token}</b></p>
            <p>{t.saveToken}</p>
          </div>
          <QRCodeSVG value={`KISAN-TOKEN-${result.token}`} size={120} />
        </div>
      )}
    </div>
  );
}