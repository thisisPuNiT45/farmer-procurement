import { useEffect, useState } from "react";
const API = "http://localhost:5000";
const STEPS = ["Booked", "Arrived", "Quality Check", "Weighed", "Payment Done"];

export default function Officer({ t }) {
  const [bookings, setBookings] = useState([]);
  const [centres, setCentres] = useState([]);
  const [stats, setStats] = useState(null);
  const [notifs, setNotifs] = useState([]);

  const load = async () => {
    const get = p => fetch(`${API}/${p}`).then(r => r.json());
    const [b, c, s, n] = await Promise.all(
      ["bookings", "centres", "stats", "notifications"].map(get));
    setBookings(b); setCentres(c); setStats(s); setNotifs(n);
  };

  useEffect(() => {
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, []);

  const update = async (token, status) => {
    await fetch(`${API}/status/${token}/${encodeURIComponent(status)}`, { method: "PUT" });
    load();
  };
  const toggle = async (id) => {
    await fetch(`${API}/centres/${id}/toggle`, { method: "PUT" });
    load();
  };

  const centreName = id => centres.find(c => c.id === id)?.name || id;
  const maxC = stats ? Math.max(1, ...stats.per_centre.map(x => x.total)) : 1;
  const maxS = stats ? Math.max(1, ...Object.values(stats.by_status)) : 1;

  return (
    <div>
      <h2>{t.dash}</h2>
      <button onClick={load}>{t.refresh}</button>

      {stats && (
        <>
          <div className="grid">
            <div className="stat"><b>{stats.total}</b>{t.totalB}</div>
            <div className="stat"><b>{stats.active}</b>{t.active}</div>
            <div className="stat"><b>{stats.completed}</b>{t.completed}</div>
          </div>
          <div className="card">
            <h3>{t.byCentre}</h3>
            {stats.per_centre.map(c => (
              <div className="bar-row" key={c.name}>
                <span className="bar-label">{c.name}</span>
                <div className="bar" style={{ width: `${(c.total / maxC) * 60}%` }} />
                <span>{c.total}</span>
              </div>
            ))}
          </div>
          <div className="card">
            <h3>{t.byStatus}</h3>
            {Object.entries(stats.by_status).map(([s, n]) => (
              <div className="bar-row" key={s}>
                <span className="bar-label">{t.steps[s]}</span>
                <div className="bar" style={{ width: `${(n / maxS) * 60}%` }} />
                <span>{n}</span>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="card">
        <h3>{t.toggle}</h3>
        {centres.map(c => (
          <button key={c.id} onClick={() => toggle(c.id)}>
            {c.name}: {c.is_open ? t.open : t.closed}
          </button>
        ))}
      </div>

      {bookings.length === 0 && <div className="card">{t.noBookings}</div>}
      {bookings.map(b => (
        <div className="card" key={b.token}>
          <h3>Token {b.token}: {b.farmer_name}</h3>
          <p>{b.phone} | {t.slotLabel}: {b.slot_time} | {t.centreLbl}: {centreName(b.centre_id)}</p>
          <p>Status: <b>{t.steps[b.status]}</b></p>
          {STEPS.map(s => (
            <button key={s} onClick={() => update(b.token, s)}>{t.steps[s]}</button>
          ))}
        </div>
      ))}

      <div className="card">
        <h3>📱 {t.notifLog}</h3>
        {notifs.map(n => (
          <div className="notif" key={n.id}>{n.created_at} → {n.phone}: {n.message}</div>
        ))}
      </div>
    </div>
  );
}