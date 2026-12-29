import { LINKEDIN_URL } from '../config'
import { outcomes } from '../data'
import AuditLink from './AuditLink'
import BookingLink from './BookingLink'
import { ArrowIcon, LinkedInIcon } from './Icons'

export default function Hero() {
  return (
    <section id="top" className="container-site grid gap-10 py-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-20">
      <div>
        <p className="eyebrow">AI adoption · Workflow automation · Worldwide</p>
        <h1 className="section-title mt-4 max-w-3xl text-[2.35rem] sm:text-5xl lg:text-[3.35rem]">
          Practical AI and automation for individuals and small businesses.
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-[var(--color-muted)]">
          I help founders, solopreneurs, and SMB owners adopt useful AI, automate workflows, and put digital systems in place—so they save hours every week and grow without enterprise complexity or cost.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <AuditLink className="btn btn-primary">
            Get your free AI automation audit
            <ArrowIcon />
          </AuditLink>
          <BookingLink className="btn btn-secondary">Book a call</BookingLink>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--color-muted)]">
          <span>Remote collaboration across time zones</span>
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-semibold text-[var(--color-navy)] no-underline hover:text-[var(--color-accent)]"
          >
            <LinkedInIcon />
            LinkedIn profile
          </a>
        </div>
      </div>

      <aside className="card p-6 shadow-[0_18px_50px_rgba(20,32,44,0.06)]">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--color-accent)]">What changes</p>
        <ul className="mt-5 space-y-5">
          {outcomes.map((item) => (
            <li key={item.title} className="border-b border-[var(--color-line)] pb-4 last:border-0 last:pb-0">
              <p className="font-semibold text-[var(--color-ink)]">{item.title}</p>
              <p className="mt-1 text-sm text-[var(--color-muted)]">{item.copy}</p>
            </li>
          ))}
        </ul>
      </aside>
    </section>
  )
}
