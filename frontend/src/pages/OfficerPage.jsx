import { useEffect, useState } from "react";
import { api } from "../api";
import { STEPS } from "../constants";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import BarChart from "../components/BarChart";
import Badge from "../components/Badge";
import Notifications from "../components/Notifications";

export default function OfficerPage({ t, onLogout }) {
  const [bookings, setBookings] = useState([]);
  const [centres, setCentres] = useState([]);
  const [stats, setStats] = useState(null);
  const [notifs, setNotifs] = useState([]);

  const load = async () => {
    try {
      const [b, c, s, n] = await Promise.all([
        api.bookings(), api.centres(), api.stats(), api.allNotifications(),
      ]);
      setBookings(b); setCentres(c); setStats(s); setNotifs(n);
    } catch (e) {
      if (e.message.includes("login")) onLogout();   // session expired
    }
  };

  useEffect(() => {
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, []);

  const update = async (token, status) => { await api.updateStatus(token, status); load(); };
  const toggle = async (id) => { await api.toggleCentre(id); load(); };
  const centreName = (id) => centres.find((c) => c.id === id)?.name || id;

  return (
    <div>
      <PageHeader title={t.dash} subtitle={t.dashSub} />

      {stats && (
        <>
          <div className="stats-grid">
            <StatCard icon="📋" value={stats.total} label={t.totalB} />
            <StatCard icon="⏳" value={stats.active} label={t.active} />
            <StatCard icon="✅" value={stats.completed} label={t.completed} />
            <StatCard icon="❌" value={stats.cancelled} label={t.cancelled} />
          </div>
          <BarChart title={t.byCentre}
                    items={stats.per_centre.map((c) => ({ label: c.name, value: c.total }))} />
          <BarChart title={t.byStatus}
                    items={Object.entries(stats.by_status)
                      .map(([s, n]) => ({ label: t.steps[s], value: n }))} />
        </>
      )}

      <div className="card">
        <h3>{t.toggle}</h3>
        {centres.map((c) => (
          <button key={c.id} className="btn-ghost btn-small" onClick={() => toggle(c.id)}>
            {c.name}: {c.is_open ? t.open : t.closed}
          </button>
        ))}
      </div>

      <h2 className="section-title">{t.allBookings}</h2>
      {bookings.length === 0 && <div className="card">{t.noBookings}</div>}
      {bookings.map((b) => (
        <div className="card" key={b.token}>
          <div className="card-head">
            <h3>Token {b.token}: {b.farmer_name}</h3>
            <Badge type={b.status === "Cancelled" ? "cancelled" : "open"}>
              {t.steps[b.status]}
            </Badge>
          </div>
          <p className="muted">{b.phone} | {t.slotLabel}: {b.slot_time} | {centreName(b.centre_id)}</p>
          {STEPS.map((s) => (
            <button key={s} className={`btn-small ${b.status === s ? "btn-active" : ""}`}
                    disabled={b.status === "Cancelled"} onClick={() => update(b.token, s)}>
              {t.steps[s]}
            </button>
          ))}
        </div>
      ))}

      <Notifications title={t.notifLog} items={notifs} showPhone />
    </div>
  );
}