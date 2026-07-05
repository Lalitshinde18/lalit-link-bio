export function AdminCard({ children, className = "" }) {
  return <section className={`admin-panel rounded-[28px] p-5 ${className}`}>{children}</section>;
}
