export default function StatCard({ icon, value, label }) {
  return (
    <div className="stat">
      <div className="icon">{icon}</div>
      <b>{value}</b>
      <span>{label}</span>
    </div>
  );
}