import { useEffect, useState } from "react";
import { api } from "../api";
import PageHeader from "../components/PageHeader";
import StatusSteps from "../components/StatusSteps";
import Notifications from "../components/Notifications";

export default function TrackPage({ t }) {
  const [token, setToken] = useState("");
  const [data, setData] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [err, setErr] = useState("");

  const fetchStatus = async (tk) => {
    try {
      setData(await api.status(tk));
      setMsgs(await api.notifications(tk));
      setErr("");
    } catch {
      setData(null); setMsgs([]); setErr(t.notFound);
    }
  };

  // auto-refresh every 5 seconds once a token is loaded
  const activeToken = data?.token;
  useEffect(() => {
    if (!activeToken) return;
    const id = setInterval(() => fetchStatus(activeToken), 5000);
    return () => clearInterval(id);
  }, [activeToken]);

  return (
    <div>
      <PageHeader title={t.trackTitle} subtitle={t.trackSub} />
      <div className="card">
        <label>{t.enterToken}</label>
        <input value={token} inputMode="numeric" onChange={(e) => setToken(e.target.value)} />
        <button className="btn-block" onClick={() => fetchStatus(token)}>{t.check}</button>
      </div>

      {err && <div className="card err">{err}</div>}

      {data && (
        <>
          <div className="card">
            <h3>{data.farmer_name} (Token {data.token})</h3>
            <p className="muted">{t.slotLabel}: {data.slot_time}</p>
            <StatusSteps status={data.status} t={t} />
          </div>
          <Notifications title={t.messages} items={msgs} />
        </>
      )}
    </div>
  );
}