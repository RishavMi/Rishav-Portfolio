import { useMemo, useState } from 'react'
import { CONTACT_EMAIL } from '../config'
import { AUDIT_QUESTIONS, isAuditComplete, scoreAudit, summarizeReport } from '../lib/audit'
import { newLeadSession, submitLead } from '../lib/leads'
import BookingLink from './BookingLink'

const emptyAnswers = {
  role: '',
  teamSize: '',
  tools: [],
  task: '',
  hours: '',
  aiTried: '',
  goal: '',
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export default function AuditQuiz() {
  const [session] = useState(() => newLeadSession())
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState(emptyAnswers)
  const [gate, setGate] = useState({ name: '', email: '', hp: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')

  const question = AUDIT_QUESTIONS[step]
  const report = useMemo(() => (isAuditComplete(answers) ? scoreAudit(answers) : null), [answers])
  const progress = Math.round(((step + 1) / AUDIT_QUESTIONS.length) * 100)

  function selectSingle(id) {
    setAnswers((current) => ({ ...current, [question.id]: id }))
  }

  function toggleMulti(id) {
    setAnswers((current) => {
      const selected = new Set(current.tools)
      if (selected.has(id)) selected.delete(id)
      else selected.add(id)
      return { ...current, tools: [...selected] }
    })
  }

  function canContinue() {
    if (!question) return false
    if (question.type === 'multi') return answers.tools.length > 0
    return Boolean(answers[question.id])
  }

  function goNext() {
    if (!canContinue()) return
    if (step < AUDIT_QUESTIONS.length - 1) setStep((value) => value + 1)
    else setStep(AUDIT_QUESTIONS.length)
  }

  async function unlockReport(event) {
    event.preventDefault()
    if (gate.hp) return

    const nextErrors = {}
    if (gate.name.trim().length < 2) nextErrors.name = 'Please enter your name.'
    if (!isEmail(gate.email.trim())) nextErrors.email = 'Please enter a valid email.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setStatus('sending')
    const quizAnswers = report.answers.map((item) => `${item.prompt} ${item.label}`).join('\n')
    const topOpportunities = report.opportunities.map((item) => `${item.rank}. ${item.title}`).join('\n')
    const reportSummary = summarizeReport(report)

    const result = await submitLead(
      {
        source: 'audit',
        stage: 'initial',
        name: gate.name.trim(),
        email: gate.email.trim(),
        message: `Most repetitive task: ${report.taskLabel}. Hours/week: ${report.hoursLabel}.`,
        quizAnswers,
        topOpportunities,
        reportSummary,
        fallbackMessage: [
          `Most repetitive task: ${report.taskLabel}`,
          `Hours/week (their estimate): ${report.hoursLabel}`,
          '',
          'Quiz answers:',
          quizAnswers,
          '',
          'Top opportunities:',
          reportSummary,
        ].join('\n'),
        hp: gate.hp,
      },
      session,
    )

    setStatus(result.ok ? 'sent' : 'error')
  }

  if (step < AUDIT_QUESTIONS.length) {
    return (
      <section className="card p-5 sm:p-7" aria-labelledby="audit-question">
        <div className="flex items-center justify-between gap-3 text-sm text-[var(--color-muted)]">
          <p>
            Question {step + 1} of {AUDIT_QUESTIONS.length}
          </p>
          <p>{progress}%</p>
        </div>
        <div className="progress-track mt-3" aria-hidden="true">
          <div className="progress-bar" style={{ width: `${progress}%` }} />
        </div>
        <h2 id="audit-question" className="section-title mt-6 text-3xl">
          {question.prompt}
        </h2>
        <p className="mt-2 text-[var(--color-muted)]">{question.help}</p>

        <div className="mt-6 grid gap-3" role={question.type === 'multi' ? 'group' : 'radiogroup'} aria-labelledby="audit-question">
          {question.options.map((option) => {
            const selected =
              question.type === 'multi' ? answers.tools.includes(option.id) : answers[question.id] === option.id
            return (
              <button
                key={option.id}
                type="button"
                className="choice min-h-14"
                aria-pressed={selected}
                onClick={() => (question.type === 'multi' ? toggleMulti(option.id) : selectSingle(option.id))}
              >
                <span className="font-semibold">{option.label}</span>
              </button>
            )
          })}
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <button type="button" className="btn btn-secondary" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}>
            Back
          </button>
          <button type="button" className="btn btn-primary" onClick={goNext} disabled={!canContinue()}>
            {step === AUDIT_QUESTIONS.length - 1 ? 'See preview' : 'Continue'}
          </button>
        </div>
      </section>
    )
  }

  if (status !== 'sent') {
    const preview = report.opportunities[0]
    return (
      <div className="grid gap-5">
        <section className="card p-5 sm:p-7">
          <p className="eyebrow">Preview</p>
          <h2 className="section-title mt-3 text-3xl">Your first automation opportunity</h2>
          <p className="mt-3 text-[var(--color-muted)]">
            Based on your answers, this is the strongest place to start. The full report adds the next two opportunities and a first step for each.
          </p>
          <article className="mt-6 rounded-2xl border border-[var(--color-line)] bg-white p-5">
            <p className="text-sm font-semibold text-[var(--color-accent)]">Opportunity 1</p>
            <h3 className="mt-2 font-serif text-2xl tracking-tight">{preview.title}</h3>
            <p className="mt-3 text-[var(--color-muted)]">{preview.summary}</p>
            <p className="mt-3 text-sm text-[var(--color-muted)]">{preview.explanation}</p>
          </article>
          <div className="preview-lock mt-4 rounded-2xl border border-dashed border-[var(--color-line)] p-5">
            <p className="font-semibold">Opportunities 2 and 3 are in the full report</p>
            <p className="mt-2 text-sm text-[var(--color-muted)]">
              Enter your name and email to unlock the rest on this page. You said the repetitive task takes {report.hoursLabel} hours a week.
            </p>
          </div>
        </section>

        <form className="card p-5 sm:p-7" onSubmit={unlockReport} noValidate>
          <h2 className="font-serif text-2xl tracking-tight">Get the full report</h2>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            The full report stays on this page after you submit. I may also send a copy by email.
          </p>
          <label className="mt-5 block">
            <span className="mb-1.5 block text-sm font-semibold">Name</span>
            <input className="field" name="name" autoComplete="name" value={gate.name} onChange={(e) => setGate((current) => ({ ...current, name: e.target.value }))} />
            {errors.name && <span className="mt-1 block text-sm text-[#9b2c2c]">{errors.name}</span>}
          </label>
          <label className="mt-4 block">
            <span className="mb-1.5 block text-sm font-semibold">Email</span>
            <input className="field" type="email" name="email" autoComplete="email" value={gate.email} onChange={(e) => setGate((current) => ({ ...current, email: e.target.value }))} />
            {errors.email && <span className="mt-1 block text-sm text-[#9b2c2c]">{errors.email}</span>}
          </label>
          <div className="hidden" aria-hidden="true">
            <label>
              Fax
              <input tabIndex={-1} autoComplete="off" value={gate.hp} onChange={(e) => setGate((current) => ({ ...current, hp: e.target.value }))} />
            </label>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button type="button" className="btn btn-secondary" onClick={() => setStep(AUDIT_QUESTIONS.length - 1)}>
              Back to questions
            </button>
            <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
              {status === 'sending' ? 'Unlocking report…' : 'Unlock full report'}
            </button>
          </div>
          {status === 'error' && (
            <p className="mt-4 rounded-lg bg-[#f8e8e6] px-4 py-3 text-[#9b2c2c]" role="alert">
              Couldn't send. Email{' '}
              <a className="font-semibold underline" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>{' '}
              or{' '}
              <BookingLink className="font-semibold underline">book a call</BookingLink>
              .
            </p>
          )}
        </form>
      </div>
    )
  }

  return (
    <section className="card p-5 sm:p-7" aria-labelledby="audit-report">
      <p className="eyebrow">Full report</p>
      <h2 id="audit-report" className="section-title mt-3 text-3xl">
        Your top 3 automation opportunities
      </h2>
      <p className="mt-3 text-[var(--color-muted)]">
        These rankings use the answers you just gave. Time notes quote your own estimate of {report.hoursLabel} hours a week. They are not a promise of hours saved.
      </p>
      <ol className="mt-6 space-y-4">
        {report.opportunities.map((item) => (
          <li key={item.id} className="rounded-2xl border border-[var(--color-line)] bg-white p-5">
            <p className="text-sm font-semibold text-[var(--color-accent)]">Opportunity {item.rank}</p>
            <h3 className="mt-2 font-serif text-2xl tracking-tight">{item.title}</h3>
            <p className="mt-3 text-[var(--color-muted)]">{item.summary}</p>
            <p className="mt-3">{item.explanation}</p>
            <p className="mt-3">
              <span className="font-semibold">Suggested first step. </span>
              {item.firstStep}
            </p>
          </li>
        ))}
      </ol>
      <div className="mt-6 rounded-2xl bg-[var(--color-accent-soft)] p-5">
        <p className="font-semibold text-[var(--color-accent-dark)]">Want to talk through the first step?</p>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          Book a 30-minute discovery call, or email {CONTACT_EMAIL}.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <BookingLink className="btn btn-primary">Book a call</BookingLink>
          <a className="btn btn-secondary" href={`mailto:${CONTACT_EMAIL}`}>
            Email Rishav
          </a>
        </div>
      </div>
    </section>
  )
}
