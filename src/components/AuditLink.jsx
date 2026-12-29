export default function AuditLink({ className, children, onClick, href = '/audit' }) {
  return (
    <a className={className} href={href} onClick={onClick}>
      {children}
    </a>
  )
}
