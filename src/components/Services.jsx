import { services } from '../data'
import AuditLink from './AuditLink'
import BookingLink from './BookingLink'

export default function Services() {
  return (
    <section id="services" className="bg-[var(--color-surface)] py-16 lg:py-20">
      <div className="container-site">
        <p className="eyebrow">Services</p>
        <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="section-title max-w-2xl text-3xl sm:text-4xl">AI adoption and automation, scoped to a concrete deliverable.</h2>
          <p className="max-w-md text-[var(--color-muted)]">
            Each engagement starts with the bottleneck, then a written plan for setup, automation, or a live tool.
          </p>
        </div>
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          {services.map((service) => (
            <article key={service.id} className="card p-6 lg:p-7">
              <p className="text-sm font-semibold text-[var(--color-accent)]">{service.outcome}</p>
              <h3 className="mt-2 font-serif text-2xl tracking-tight">{service.title}</h3>
              <p className="mt-3 text-[var(--color-muted)]">{service.copy}</p>
              <p className="mt-5 text-sm font-semibold uppercase tracking-[0.12em] text-[var(--color-navy)]">Deliverables</p>
              <ul className="mt-3 space-y-2 text-[0.98rem]">
                {service.deliverables.map((point) => (
                  <li key={point} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent)]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <AuditLink className="btn btn-primary">Get your free AI automation audit</AuditLink>
          <BookingLink className="btn btn-secondary">Book a call</BookingLink>
        </div>
      </div>
    </section>
  )
}
