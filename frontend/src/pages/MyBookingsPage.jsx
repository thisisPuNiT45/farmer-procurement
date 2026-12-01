import { useState } from "react";
import { api } from "../api";
import PageHeader from "../components/PageHeader";
import StatusSteps from "../components/StatusSteps";

export default function MyBookingsPage({ t }) {
  const [phone, setPhone] = useState("");
  const [list, setList] = useState(null);
  const [error, setError] = useState("");

  const search = async () => {
    setError("");
    if (!/^\d{10}$/.test(phone)) return setError(t.badPhone);
    setList(await api.myBookings(phone));
  };

  const cancel = async (token) => {
    if (!window.confirm(t.cancelAsk)) return;
    try {
      await api.cancel(token, phone);
      search();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div>
      <PageHeader title={t.myTitle} subtitle={t.mySub} />
      <div className="card">
        <label>{t.phone}</label>
        <input value={phone} maxLength={10} inputMode="numeric"
               onChange={(e) => setPhone(e.target.value)} />
        <button className="btn-block" onClick={search}>{t.search}</button>
        {error && <p className="err">{error}</p>}
      </div>

      {list && list.length === 0 && <div className="card">{t.noneFound}</div>}

      {list && list.map((b) => (
        <div className="card" key={b.token}>
          <div className="card-head">
            <h3>Token {b.token}</h3>
            <span className="muted">{b.centre_name} | {b.slot_time}</span>
          </div>
          <StatusSteps status={b.status} t={t} />
          {b.status === "Booked" && (
            <button className="btn-danger btn-small" onClick={() => cancel(b.token)}>
              {t.cancelBtn}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}