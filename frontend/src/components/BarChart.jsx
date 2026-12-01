// items = [{ label: "Bhopal Mandi", value: 5 }, ...]
export default function BarChart({ title, items }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="card">
      <h3>{title}</h3>
      {items.map((i) => (
        <div className="bar-row" key={i.label}>
          <span className="bar-label">{i.label}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${(i.value / max) * 100}%` }} />
          </div>
          <span className="bar-value">{i.value}</span>
        </div>
      ))}
    </div>
  );
}