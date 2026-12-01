import Badge from "./Badge";

export default function CentreCard({ centre, wait, rec, t }) {
  return (
    <div className="card">
      <div className="card-head">
        <h3>{centre.name}</h3>
        <Badge type={centre.is_open ? "open" : "closed"}>
          {centre.is_open ? t.open : t.closed}
        </Badge>
      </div>
      <p>🌾 {t.crop}: <b>{centre.crop}</b> &nbsp;|&nbsp; {t.msp}: <b>₹{centre.price}</b>{t.perQ}</p>
      <p className="muted">📅 {t.schedule}: {centre.open_from} → {centre.open_to}</p>

      {wait && (
        <p>
          ⏱️ {t.predicted}: <b>{wait.predicted_wait_minutes} {t.min}</b>{" "}
          <Badge type={wait.crowd_level}>{t[wait.crowd_level]}</Badge>{" "}
          <span className="muted">({t.ai})</span>
        </p>
      )}

      {rec && (
        <>
          <table className="slot-table">
            <thead>
              <tr><th>{t.slotCol}</th><th>{t.waitCol}</th><th>{t.leftCol}</th></tr>
            </thead>
            <tbody>
              {rec.slots.map((s) => (
                <tr key={s.slot} className={s.slot === rec.best_slot ? "best" : ""}>
                  <td>{s.slot === rec.best_slot ? "⭐ " : ""}{s.slot}</td>
                  <td>
                    {s.predicted_wait_minutes} {t.min}{" "}
                    <Badge type={s.crowd_level}>{t[s.crowd_level]}</Badge>
                  </td>
                  <td>{s.slots_left > 0 ? s.slots_left : t.full}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {rec.best_slot && (
            <div className="best-tip">⭐ {t.bestTime}: <b>{rec.best_slot}</b></div>
          )}
        </>
      )}
    </div>
  );
}