export default function AuditLink({ className, children, onClick }) {
  return (
    <a className={className} href="/audit" onClick={onClick}>
      {children}
    </a>
  )
}
