export default function Notifications({ title, items, showPhone }) {
  return (
    <div className="card">
      <h3>📱 {title}</h3>
      {items.map((n) => (
        <div className="notif" key={n.id}>
          {n.created_at}{showPhone ? ` → ${n.phone}` : ""}: {n.message}
        </div>
      ))}
    </div>
  );
}