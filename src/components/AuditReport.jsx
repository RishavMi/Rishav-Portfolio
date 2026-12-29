import { CONTACT_EMAIL } from '../config'
import BookingLink from './BookingLink'

function ScoreGauge({ value, label }) {
  const radius = 42
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (value / 100) * circumference
  return (
    <div className="score-gauge" role="img" aria-label={`${label}: ${value} out of 100`}>
      <svg viewBox="0 0 120 120" className="h-28 w-28">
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

export default function AuditReport({
  report,
  lead,
  emailStatus,
  downloadStatus,
  deepStatus,
  canDeepen,
  onEmailReport,
  onDownloadPdf,
  onDeepen,
}) {
  const business = report.path === 'business'
  const findings = report.keyFindings || report.slips || []

  return (
    <article id="audit-report" className="audit-report grid gap-5">
      <section className="card p-5 sm:p-7">
        <p className="eyebrow">Consultant report</p>
        <h2 className="section-title mt-3 text-3xl">{report.title}</h2>
        <div className="mt-4 rounded-2xl border border-[var(--color-line)] bg-white p-4">
          <p className="text-sm font-semibold text-[var(--color-accent)]">Prepared for</p>
          <dl className="mt-3 grid gap-2 text-sm">
            <div>
              <dt className="text-[var(--color-muted)]">Name</dt>
              <dd className="font-semibold">{lead.name}</dd>
            </div>
            <div>
              <dt className="text-[var(--color-muted)]">Business name</dt>
              <dd className="font-semibold">{lead.company || report.company || 'not provided'}</dd>
            </div>
            <div>
              <dt className="text-[var(--color-muted)]">Website</dt>
              <dd className="font-semibold">
                {report.website ? (
                  <a className="underline" href={/^https?:\/\//i.test(report.website) ? report.website : `https://${report.website}`} target="_blank" rel="noopener noreferrer">
                    {report.website}
                  </a>
                ) : (
                  'not provided'
                )}
              </dd>
            </div>
            {report.industryTitle && (
              <div>
                <dt className="text-[var(--color-muted)]">Industry</dt>
                <dd className="font-semibold">{report.industryTitle}</dd>
              </div>
            )}
          </dl>
          <p className="mt-3 text-sm text-[var(--color-muted)]">Every number comes from your answers.</p>
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
          <ScoreGauge value={report.overall} label={report.scoreLabel} />
          <p className="text-[var(--color-muted)]">{report.overallMeaning}</p>
        </div>
        {report.hook && <p className="mt-4 text-sm text-[var(--color-muted)]">{report.hook}</p>}
        {report.deepAudit && (
          <p className="mt-4 rounded-lg bg-[var(--color-accent-soft)] px-4 py-3 text-sm text-[var(--color-accent-dark)]" role="status">
            This report now uses the deeper audit answers.
          </p>
        )}
      </section>

      {canDeepen && (
        <section className="card p-5 sm:p-7 no-print">
          <h2 className="font-serif text-2xl tracking-tight">Make my report more accurate</h2>
          <p className="mt-3 text-[var(--color-muted)]">
            Optional. Answer the remaining questions, plus tools and your main goal. The scores, findings, and PDF will update from those extra answers.
          </p>
          <button type="button" className="btn btn-secondary mt-5" onClick={onDeepen}>
            Make my report more accurate
          </button>
        </section>
      )}

      <section className="card p-5 sm:p-7">
        <h2 className="font-serif text-2xl tracking-tight">{business ? 'Seven areas of the business' : 'Seven areas of your week'}</h2>
        <div className="mt-4 grid gap-3">
          {report.areas.map((area) => (
            <article key={area.id} className="rounded-2xl border border-[var(--color-line)] bg-white p-4">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-semibold">{area.title}</h3>
                <p className="text-sm font-semibold text-[var(--color-accent)]">
                  {area.score}/100 · {area.band}
                </p>
              </div>
              <div className="progress-track mt-3" aria-hidden="true">
                <div className="progress-bar" style={{ width: `${area.score}%` }} />
              </div>
              {area.note && <p className="mt-2 text-sm text-[var(--color-muted)]">{area.note}</p>}
            </article>
          ))}
        </div>
      </section>

      <section className="card p-5 sm:p-7">
        <h2 className="font-serif text-2xl tracking-tight">Three leaks to fix first</h2>
        <ol className="mt-4 space-y-3">
          {findings.slice(0, 3).map((item) => (
            <li key={item} className="rounded-2xl bg-[var(--color-accent-soft)] px-4 py-3 text-[var(--color-accent-dark)]">
              {item}
            </li>
          ))}
        </ol>
      </section>

      {report.cost && (
        <section className="card p-5 sm:p-7">
          <h2 className="font-serif text-2xl tracking-tight">Cost of doing nothing</h2>
          <p className="mt-2 text-sm text-[var(--color-muted)]">{report.cost.note}</p>
          <dl className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[var(--color-line)] bg-white p-4">
              <dt className="text-sm text-[var(--color-muted)]">Weekly</dt>
              <dd className="mt-1 font-serif text-2xl">{report.cost.weeklyLabel}</dd>
            </div>
            <div className="rounded-2xl border border-[var(--color-line)] bg-white p-4">
              <dt className="text-sm text-[var(--color-muted)]">Monthly</dt>
              <dd className="mt-1 font-serif text-2xl">{report.cost.monthlyLabel}</dd>
            </div>
            <div className="rounded-2xl border border-[var(--color-line)] bg-white p-4">
              <dt className="text-sm text-[var(--color-muted)]">Yearly</dt>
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

      {report.siteCheck && !report.siteCheck.skipped && (
        <section className="card p-5 sm:p-7">
          <h2 className="font-serif text-2xl tracking-tight">Your website check</h2>
          <p className="mt-2 text-sm text-[var(--color-muted)]">{report.siteCheck.note}</p>
          {(report.siteCheck.topIssues || []).length > 0 && (
            <ul className="mt-4 space-y-2">
              {report.siteCheck.topIssues.slice(0, 3).map((issue) => (
                <li key={issue.id} className="rounded-2xl bg-[var(--color-accent-soft)] px-4 py-3 text-sm text-[var(--color-accent-dark)]">
                  {issue.text}
                </li>
              ))}
            </ul>
          )}
          {report.siteCheck.ok && (
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {report.siteCheck.checks
                .filter((item) => item.id !== 'ecommerce' || item.passed)
                .map((item) => (
                  <li key={item.id} className="flex items-start gap-2 text-sm">
                    <span className={item.passed ? 'font-semibold text-[var(--color-accent)]' : 'font-semibold text-[#9b2c2c]'}>
                      {item.passed ? '✓' : '✗'}
                    </span>
                    <span>
                      <span className="font-semibold">{item.label}</span>
                      {!item.passed && item.suggestion ? <span className="block text-[var(--color-muted)]">{item.suggestion}</span> : null}
                    </span>
                  </li>
                ))}
            </ul>
          )}
        </section>
      )}

      <section className="card p-5 sm:p-7">
        <h2 className="font-serif text-2xl tracking-tight">SWOT</h2>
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
                {items.slice(0, 3).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="card p-5 sm:p-7">
        <h2 className="font-serif text-2xl tracking-tight">{business ? 'Top 3 automations' : 'Three setups'}</h2>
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
              <p className="mt-2 text-sm text-[var(--color-muted)]">{item.oneLiner}</p>
              <p className="mt-2">{item.benefit || item.result}</p>
              {item.toolsLead && <p className="mt-2 text-sm">{item.toolsLead}</p>}
              {item.howBuilt && <p className="mt-1 text-sm text-[var(--color-muted)]">{item.howBuilt}</p>}
            </li>
          ))}
        </ol>
      </section>

      <section className="card p-5 sm:p-7">
        <h2 className="font-serif text-2xl tracking-tight">{business ? '30-day plan' : 'Two-week plan'}</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-[var(--color-muted)]">
          {(report.plan30 || []).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </section>

      <section className="card p-5 sm:p-7 no-print">
        <h2 className="font-serif text-2xl tracking-tight">Book a free 30-minute Automation Roadmap Call with Rishav</h2>
        <p className="mt-3 text-[var(--color-muted)]">
          Walk through the first workflow, email the report to yourself, or download the PDF. You can also write to {CONTACT_EMAIL}.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <BookingLink className="btn btn-primary">Book a free 30-minute call</BookingLink>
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
        {deepStatus === 'error' && (
          <p className="mt-4 rounded-lg bg-[#f8e8e6] px-4 py-3 text-[#9b2c2c]" role="alert">
            The updated report is on this page. The deeper answers could not be sent. Email {CONTACT_EMAIL} if you want Rishav to see them.
          </p>
        )}
      </section>
    </article>
  )
}
