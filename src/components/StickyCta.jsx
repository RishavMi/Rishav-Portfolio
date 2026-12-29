import AuditLink from './AuditLink'
import BookingLink from './BookingLink'

export default function StickyCta({ showAudit = true, auditHref = '/audit' }) {
  return (
    <div className="sticky-cta lg:hidden">
      <div className="container-site flex gap-2 py-3">
        {showAudit ? (
          <AuditLink className="btn btn-primary flex-1 px-3 text-sm" href={auditHref}>
            Free audit
          </AuditLink>
        ) : (
          <a href="/" className="btn btn-secondary flex-1 px-3 text-sm">
            Back to site
          </a>
        )}
        <BookingLink className="btn btn-secondary flex-1 px-3 text-sm">Book a call</BookingLink>
      </div>
    </div>
  )
}
