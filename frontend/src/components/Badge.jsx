// type is one of: low, medium, high, open, closed, cancelled
export default function Badge({ type, children }) {
  return <span className={`badge ${type}`}>{children}</span>;
}