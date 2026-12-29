import { CONTACT_EMAIL } from '../config'
import BookingLink from './BookingLink'

function ScoreGauge({ value, label }) {
  const radius = 42
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (value / 100) * circumference
  return (
    <div className="score-gauge" role="img" aria-label={`${label}: ${value} out of 100`}>
      <svg viewBox="0 0 120 120" className="h-32 w-32">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#e7e0d2" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="#0c6b4d"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 60 60)"
        />
        <text x="60" y="56" textAnchor="middle" className="fill-[var(--color-ink)]" fontSize="22" fontFamily="Fraunces, Georgia, serif">
          {value}
        </text>
        <text x="60" y="74" textAnchor="middle" className="fill-[var(--color-muted)]" fontSize="10">
          / 100
        </text>
      </svg>
      <p className="mt-2 text-center text-sm font-semibold">{label}</p>
    </div>
  )
}

function AreaBars({ areas }) {
  return (
    <div className="grid gap-4">
      {areas.map((area) => (
        <article key={area.id} className="rounded-2xl border border-[var(--color-line)] bg-white p-4">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-semibold">{area.title}</h3>
            <p className="text-sm font-semibold text-[var(--color-accent)]">{area.score}/100</p>
          </div>
          <div className="progress-track mt-3" aria-hidden="true">
            <div className="progress-bar" style={{ width: `${area.score}%` }} />
          </div>
          <p className="mt-3 text-sm text-[var(--color-muted)]">{area.meaning}</p>
        </article>
      ))}
    </div>
  )
}

export default function AuditReport({ report, lead, emailStatus, downloadStatus, onEmailReport, onDownloadPdf }) {
  const business = report.path === 'business'

  return (
    <article id="audit-report" className="audit-report grid gap-5">
      <section className="card p-5 sm:p-7">
        <p className="eyebrow">Consultant report</p>
        <h2 className="section-title mt-3 text-3xl">{report.title}</h2>
        <p className="mt-3 text-sm text-[var(--color-muted)]">
          Prepared for {lead.name}
          {lead.company ? ` · ${lead.company}` : ''}. Prepared by Rishav Mishra, rishavmishra.com.
        </p>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          Every number below comes from the answers you just gave. Nothing here is an industry benchmark.
        </p>
      </section>

      <section className="card p-5 sm:p-7">
        <h2 className="font-serif text-2xl tracking-tight">Executive summary</h2>
        <ul className="mt-4 space-y-3">
          {report.executiveSummary.map((item) => (
            <li key={item} className="text-[var(--color-muted)]">
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="card p-5 sm:p-7">
        <div className="grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
          <ScoreGauge value={report.overall} label={report.scoreLabel} />
          <div>
            <h2 className="section-title text-3xl">{report.scoreLabel}</h2>
            <p className="mt-3 text-[var(--color-muted)]">{report.overallMeaning}</p>
          </div>
        </div>
        <h3 className="mt-8 font-serif text-2xl tracking-tight">Area breakdown</h3>
        <div className="mt-5">
          <AreaBars areas={report.areas} />
        </div>
      </section>

      <section className="card p-5 sm:p-7">
        <h2 className="font-serif text-2xl tracking-tight">SWOT analysis</h2>
        <p className="mt-2 text-sm text-[var(--color-muted)]">{report.swot.note}</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {[
            ['Strengths', report.swot.strengths],
            ['Weaknesses', report.swot.weaknesses],
            ['Opportunities', report.swot.opportunities],
            ['Threats', report.swot.threats],
          ].map(([title, items]) => (
            <article key={title} className="rounded-2xl border border-[var(--color-line)] bg-white p-4">
              <h3 className="font-semibold">{title}</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[var(--color-muted)]">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="card p-5 sm:p-7">
        <h2 className="font-serif text-2xl tracking-tight">Findings by area</h2>
        <div className="mt-4 rounded-2xl bg-[var(--color-paper)] p-4">
          <p className="text-sm font-semibold">Your current tools</p>
          <p className="mt-1 text-sm text-[var(--color-muted)]">{report.toolsLabel}</p>
        </div>
        <div className="mt-5 grid gap-4">
          {report.areas.map((area) => (
            <article key={area.id} className="rounded-2xl border border-[var(--color-line)] bg-white p-4">
              <h3 className="font-semibold">
                {area.title} · {area.score}/100
              </h3>
              <p className="mt-2 text-sm text-[var(--color-muted)]">{area.finding}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="card p-5 sm:p-7">
        <h2 className="font-serif text-2xl tracking-tight">
          {business ? 'Where time and leads are likely slipping' : 'Where the day is likely leaking time'}
        </h2>
        <p className="mt-2 text-sm text-[var(--color-muted)]">These notes are drawn only from your answers.</p>
        <ul className="mt-4 space-y-3">
          {report.slips.map((item) => (
            <li key={item} className="rounded-2xl bg-[var(--color-accent-soft)] px-4 py-3 text-[var(--color-accent-dark)]">
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="card p-5 sm:p-7">
        <h2 className="font-serif text-2xl tracking-tight">
          {business ? 'Top 3 recommended automations' : 'Three concrete setups'}
        </h2>
        <ol className="mt-5 space-y-4">
          {report.workflows.map((item) => (
            <li key={item.id} className="rounded-2xl border border-[var(--color-line)] bg-white p-5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-[var(--color-accent)]">
                  {business ? `Automation ${item.rank}` : `Setup ${item.rank}`}
                </p>
                {item.tag && (
                  <span className="rounded-full border border-[var(--color-line)] px-2.5 py-0.5 text-xs font-semibold">{item.tag}</span>
                )}
              </div>
              <h3 className="mt-2 font-serif text-2xl tracking-tight">{item.title}</h3>
              {item.why && <p className="mt-2 text-sm text-[var(--color-muted)]">{item.why}</p>}
              {item.trigger && (
                <p className="mt-3">
                  <span className="font-semibold">Trigger. </span>
                  {item.trigger}
                </p>
              )}
              <p className="mt-3 font-semibold">Steps</p>
              <ol className="mt-2 list-decimal space-y-1 pl-5">
                {item.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p className="mt-3">
                <span className="font-semibold">Result. </span>
                {item.result}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {report.cost && (
        <section className="card p-5 sm:p-7">
          <h2 className="font-serif text-2xl tracking-tight">Cost of doing nothing</h2>
          <p className="mt-2 text-sm text-[var(--color-muted)]">{report.cost.note}</p>
          <dl className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-white p-4 border border-[var(--color-line)]">
              <dt className="text-sm text-[var(--color-muted)]">Weekly estimate</dt>
              <dd className="mt-1 font-serif text-2xl">{report.cost.weeklyLabel}</dd>
            </div>
            <div className="rounded-2xl bg-white p-4 border border-[var(--color-line)]">
              <dt className="text-sm text-[var(--color-muted)]">Monthly estimate</dt>
              <dd className="mt-1 font-serif text-2xl">{report.cost.monthlyLabel}</dd>
            </div>
            <div className="rounded-2xl bg-white p-4 border border-[var(--color-line)]">
              <dt className="text-sm text-[var(--color-muted)]">Yearly estimate</dt>
              <dd className="mt-1 font-serif text-2xl">{report.cost.yearlyLabel}</dd>
            </div>
          </dl>
        </section>
      )}

      {!business && (
        <section className="card p-5 sm:p-7">
          <h2 className="font-serif text-2xl tracking-tight">Time from your own numbers</h2>
          <p className="mt-3 text-[var(--color-muted)]">{report.timeNote}</p>
        </section>
      )}

      {report.stack && (
        <section className="card p-5 sm:p-7">
          <h2 className="font-serif text-2xl tracking-tight">Recommended personal AI stack</h2>
          <ul className="mt-4 space-y-3">
            {report.stack.map((item) => (
              <li key={item.name} className="rounded-2xl border border-[var(--color-line)] bg-white p-4">
                <p className="font-semibold">{item.name}</p>
                <p className="mt-1 text-sm text-[var(--color-muted)]">{item.why}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card p-5 sm:p-7">
        <h2 className="font-serif text-2xl tracking-tight">{business ? 'Phased roadmap' : 'Two-week setup plan'}</h2>
        <ol className="mt-5 grid gap-4">
          {report.roadmap.map((phase) => (
            <li key={phase.phase} className="rounded-2xl border border-[var(--color-line)] bg-white p-5">
              <h3 className="font-semibold">{phase.phase}</h3>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-[var(--color-muted)]">
                {phase.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section className="card p-5 sm:p-7">
        <h2 className="font-serif text-2xl tracking-tight">How we’d do this together</h2>
        <ol className="mt-5 grid gap-3 sm:grid-cols-2">
          {report.process.map((item, index) => (
            <li key={item.title} className="rounded-2xl border border-[var(--color-line)] bg-white p-4">
              <p className="text-sm font-semibold text-[var(--color-gold)]">0{index + 1}</p>
              <h3 className="mt-1 font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm text-[var(--color-muted)]">{item.copy}</p>
            </li>
          ))}
        </ol>
        <div className="mt-5 rounded-2xl bg-[var(--color-paper)] p-5">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--color-accent)]">Related case study</p>
          <h3 className="mt-2 font-serif text-2xl tracking-tight">{report.caseStudy.title}</h3>
          <p className="mt-2 text-[var(--color-muted)]">{report.caseStudy.problem}</p>
          <a className="mt-3 inline-flex font-semibold text-[var(--color-navy)]" href={report.caseStudy.href}>
            Read the case study
          </a>
        </div>
      </section>

      <section className="card p-5 sm:p-7 no-print">
        <h2 className="font-serif text-2xl tracking-tight">
          {business ? 'Walk through this plan on a call' : 'Want this set up for you?'}
        </h2>
        <p className="mt-3 text-[var(--color-muted)]">
          {business
            ? 'Book a 30-minute call to walk through this plan, or email the report to yourself and keep a PDF copy.'
            : 'Book a 30-minute call for a done-for-you setup, or keep this report and work through the two-week plan.'}
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <BookingLink className="btn btn-primary">Book a 30-min call</BookingLink>
          <button type="button" className="btn btn-secondary" onClick={onEmailReport} disabled={emailStatus === 'sending'}>
            {emailStatus === 'sending' ? 'Sending report…' : 'Email me this report'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onDownloadPdf} disabled={downloadStatus === 'working'}>
            {downloadStatus === 'working' ? 'Preparing PDF…' : 'Download your report (PDF)'}
          </button>
        </div>
        {emailStatus === 'sent' && (
          <p className="mt-4 rounded-lg bg-[var(--color-accent-soft)] px-4 py-3 text-[var(--color-accent-dark)]" role="status">
            The PDF report was emailed to {lead.email}. You can also download it here. If a copy does not arrive, write to {CONTACT_EMAIL}.
          </p>
        )}
        {emailStatus === 'download' && (
          <p className="mt-4 rounded-lg bg-[var(--color-accent-soft)] px-4 py-3 text-[var(--color-accent-dark)]" role="status">
            Email delivery is not configured yet. Download the PDF here, or write to {CONTACT_EMAIL}.
          </p>
        )}
        {downloadStatus === 'error' && (
          <p className="mt-4 rounded-lg bg-[#f8e8e6] px-4 py-3 text-[#9b2c2c]" role="alert">
            The PDF could not be downloaded. The report is still on this page, and you can write to {CONTACT_EMAIL}.
          </p>
        )}
        {emailStatus === 'error' && (
          <p className="mt-4 rounded-lg bg-[#f8e8e6] px-4 py-3 text-[#9b2c2c]" role="alert">
            The report is still on this page. Print or save it as a PDF, or email {CONTACT_EMAIL}.
          </p>
        )}
      </section>
    </article>
  )
}
