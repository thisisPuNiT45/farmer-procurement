import { STEPS } from "../constants";

export default function StatusSteps({ status, t }) {
  if (status === "Cancelled") {
    return <div className="cancel-banner">❌ {t.cancelledMsg}</div>;
  }
  const current = STEPS.indexOf(status);
  return (
    <div className="steps">
      {STEPS.map((s, i) => (
        <div key={s} className={`step ${i <= current ? "done" : ""} ${i === current ? "current" : ""}`}>
          <div className="dot">{i <= current ? "✓" : i + 1}</div>
          {t.steps[s]}
        </div>
      ))}
    </div>
  );
}