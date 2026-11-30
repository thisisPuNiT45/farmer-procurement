import { useEffect, useState } from "react";
const API = "http://localhost:5000";
const STEPS = ["Booked", "Arrived", "Quality Check", "Weighed", "Payment Done"];

export default function Track({ t }) {
  const [token, setToken] = useState("");
  const [data, setData] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [err, setErr] = useState("");

  const fetchStatus = async (tk) => {
    const res = await fetch(`${API}/status/${tk}`);
    if (!res.ok) { setData(null); setMsgs([]); setErr(t.notFound); return; }
    setErr("");
    setData(await res.json());
    setMsgs(await (await fetch(`${API}/notifications?token=${tk}`)).json());
  };

  const activeToken = data?.token;
  useEffect(() => {
    if (!activeToken) return;
    const id = setInterval(() => fetchStatus(activeToken), 5000);
    return () => clearInterval(id);
  }, [activeToken]);

  const current = data ? STEPS.indexOf(data.status) : -1;

  return (
    <div>
      <h2>{t.trackTitle}</h2>
      <div className="card">
        <input placeholder={t.enterToken} value={token}
               onChange={e => setToken(e.target.value)} />
        <button onClick={() => fetchStatus(token)}>{t.check}</button>
      </div>

      {err && <div className="card err">{err}</div>}

      {data && (
        <>
          <div className="card">
            <h3>{data.farmer_name} (Token {data.token})</h3>
            <p>{t.slotLabel}: {data.slot_time}</p>
            <div className="steps">
              {STEPS.map((s, i) => (
                <div key={s} className={`step ${i <= current ? "done" : ""}`}>
                  {t.steps[s]}
                </div>
              ))}
            </div>
            <p><small>🔄 {t.live}</small></p>
          </div>
          <div className="card">
            <h3>📱 {t.messages}</h3>
            {msgs.map(m => (
              <div className="notif" key={m.id}>{m.created_at}: {m.message}</div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}