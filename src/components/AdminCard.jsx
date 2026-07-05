export function AdminCard({ children, className = "" }) {
  return <section className={`admin-panel pro-card rounded-[24px] p-5 sm:p-6 ${className}`}>{children}</section>;
}
