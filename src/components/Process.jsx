import { processSteps } from '../data'
import AuditLink from './AuditLink'
import BookingLink from './BookingLink'

export default function Process() {
  return (
    <section id="process" className="container-site py-16 lg:py-20">
      <p className="eyebrow">How we work together</p>
      <h2 className="section-title mt-3 max-w-3xl text-3xl sm:text-4xl">A straightforward engagement model for remote clients worldwide.</h2>
      <p className="mt-4 max-w-2xl text-[var(--color-muted)]">
        Discovery first, then a fixed-scope sprint or retainer, async-first updates with overlap across time zones, and a working AI or automation deliverable.
      </p>
      <ol className="mt-10 grid gap-5 md:grid-cols-2">
        {processSteps.map((item) => (
          <li key={item.step} className="card p-6">
            <p className="font-serif text-3xl text-[var(--color-gold)]">{item.step}</p>
            <h3 className="mt-3 font-serif text-2xl tracking-tight">{item.title}</h3>
            <p className="mt-3 text-[var(--color-muted)]">{item.copy}</p>
          </li>
        ))}
      </ol>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <AuditLink className="btn btn-primary">Get your free AI automation audit</AuditLink>
        <BookingLink className="btn btn-secondary">Book a call</BookingLink>
      </div>
    </section>
  )
}
