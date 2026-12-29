import { useMemo, useRef, useState } from 'react'
import { CONTACT_EMAIL } from '../config'
import {
  buildReport,
  emptyAnswers,
  isAuditComplete,
  isQuestionAnswered,
  questionsFor,
  summarizeReport,
} from '../lib/audit'
import { newLeadSession, submitLead } from '../lib/leads'
import AuditReport from './AuditReport'
import BookingLink from './BookingLink'

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function leadPayload(report, gate, answers, extra = {}) {
  const quizAnswers = report.answers.map((item) => `${item.prompt} ${item.label}`).join('\n')
  const topOpportunities = report.workflows.map((item) => `${item.rank}. ${item.title}`).join('\n')
  const reportSummary = summarizeReport(report)
  return {
    source: 'audit',
    name: gate.name.trim(),
    email: gate.email.trim(),
    company: gate.company.trim(),
    website: answers.websiteSkip ? '' : String(answers.website || '').trim(),
    siteCheckSummary: report.siteCheck?.summary || '',
    answers: { ...answers, company: gate.company.trim(), siteCheck: report.siteCheck || answers.siteCheck },
    message: `${report.title}. ${report.scoreLabel}: ${report.overall}/100.`,
    quizAnswers,
    topOpportunities,
    reportSummary,
    fallbackMessage: reportSummary,
    hp: gate.hp,
    ...extra,
  }
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export default function AuditQuiz() {
  const [session] = useState(() => newLeadSession())
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState(emptyAnswers)
  const [gate, setGate] = useState({ name: '', email: '', company: '', hp: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [emailStatus, setEmailStatus] = useState('idle')
  const [downloadStatus, setDownloadStatus] = useState('idle')
  const [pdfFile, setPdfFile] = useState({ base64: '', name: '' })
  const [siteCheckStatus, setSiteCheckStatus] = useState('idle')
  const siteCheckUrl = useRef('')

  const questions = questionsFor(answers)
  const question = questions[step]
  const report = useMemo(() => (isAuditComplete(answers) ? buildReport(answers) : null), [answers])
  const progress = Math.round(((step + 1) / questions.length) * 100)

  function startSiteCheck(website) {
    const url = String(website || '').trim()
    if (!url || siteCheckUrl.current === url) return
    siteCheckUrl.current = url
    setSiteCheckStatus('checking')
    fetch('/api/site-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ website: url }),
    })
      .then((response) => response.json())
      .then((data) => {
        setAnswers((current) => ({
          ...current,
          siteCheck: data.siteCheck || {
            ok: false,
            note: 'We could not check the homepage. The rest of this report uses your answers only.',
          },
        }))
        setSiteCheckStatus(data.siteCheck?.ok ? 'done' : 'failed')
      })
      .catch(() => {
        setAnswers((current) => ({
          ...current,
          siteCheck: {
            ok: false,
            skipped: false,
            note: 'We could not check the homepage. The rest of this report uses your answers only.',
          },
        }))
        setSiteCheckStatus('failed')
      })
  }

  function update(field, value) {
    setAnswers((current) => {
      if (field === 'path' && current.path && current.path !== value) {
        return { ...emptyAnswers(), path: value }
      }
      return { ...current, [field]: value }
    })
  }

  function selectSingle(id) {
    update(question.id, id)
  }

  function toggleMulti(id) {
    setAnswers((current) => {
      const selected = new Set(current[question.id] || [])
      if (selected.has(id)) selected.delete(id)
      else selected.add(id)
      return { ...current, [question.id]: [...selected] }
    })
  }

  function goNext() {
    if (!isQuestionAnswered(question, answers)) return
    if (question.id === 'website' && !answers.websiteSkip) startSiteCheck(answers.website)
    if (step < questions.length - 1) setStep((value) => value + 1)
    else setStep(questions.length)
  }

  function goBack() {
    if (step === 0) return
    setStep((value) => value - 1)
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
    const result = await submitLead(leadPayload(report, gate, answers, { stage: 'initial' }), session)
    setStatus(result.ok ? 'sent' : 'error')
    if (result.ok) {
      setEmailStatus(result.reportEmailed ? 'sent' : 'idle')
      if (result.pdfBase64) setPdfFile({ base64: result.pdfBase64, name: result.pdfName || 'audit-report.pdf' })
    }
  }

  async function emailReport() {
    setEmailStatus('sending')
    const result = await submitLead(
      leadPayload(report, gate, answers, {
        stage: 'followup',
        leadId: session.leadId,
        message: `Please email this ${report.title} to ${gate.email.trim()}.`,
      }),
      session,
    )
    if (result.pdfBase64) setPdfFile({ base64: result.pdfBase64, name: result.pdfName || 'audit-report.pdf' })
    setEmailStatus(result.ok && (result.reportEmailed || result.pdfBase64) ? (result.reportEmailed ? 'sent' : 'download') : 'error')
  }

  async function downloadPdf() {
    setDownloadStatus('working')
    try {
      if (pdfFile.base64) {
        const binary = atob(pdfFile.base64)
        const bytes = new Uint8Array(binary.length)
        for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
        downloadBlob(new Blob([bytes], { type: 'application/pdf' }), pdfFile.name || 'audit-report.pdf')
        setDownloadStatus('done')
        return
      }
      const response = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: gate.name.trim(),
          email: gate.email.trim(),
          company: gate.company.trim(),
          answers: { ...answers, company: gate.company.trim(), siteCheck: report.siteCheck || answers.siteCheck },
        }),
      })
      if (!response.ok) throw new Error('PDF download failed')
      const blob = await response.blob()
      downloadBlob(blob, 'audit-report.pdf')
      setDownloadStatus('done')
    } catch {
      setDownloadStatus('error')
    }
  }

  if (step < questions.length) {
    return (
      <section className="card p-5 sm:p-7" aria-labelledby="audit-question">
        <div className="flex items-center justify-between gap-3 text-sm text-[var(--color-muted)]">
          <p>
            Question {step + 1} of {questions.length}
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

        {question.type === 'website' && (
          <div className="mt-6 grid gap-3">
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Business website</span>
              <input
                className="field"
                name="website"
                inputMode="url"
                autoComplete="url"
                placeholder="yourbusiness.com"
                value={answers.website}
                disabled={answers.websiteSkip}
                onChange={(e) => {
                  setAnswers((current) => ({
                    ...current,
                    websiteSkip: false,
                    website: e.target.value,
                    siteCheck: null,
                  }))
                  siteCheckUrl.current = ''
                }}
              />
            </label>
            <button
              type="button"
              className="choice min-h-12"
              aria-pressed={answers.websiteSkip}
              onClick={() => {
                setAnswers((current) => ({
                  ...current,
                  websiteSkip: !current.websiteSkip,
                  website: current.websiteSkip ? current.website : '',
                  siteCheck: current.websiteSkip ? current.siteCheck : { skipped: true, ok: false },
                }))
                siteCheckUrl.current = ''
                setSiteCheckStatus('idle')
              }}
            >
              <span className="font-semibold">I don’t have a website</span>
            </button>
          </div>
        )}

        {question.type !== 'capacity' && question.type !== 'website' && (
          <div className="mt-6 grid gap-3" role={question.type === 'multi' ? 'group' : 'radiogroup'} aria-labelledby="audit-question">
            {question.options.map((option) => {
              const selected =
                question.type === 'multi' ? (answers[question.id] || []).includes(option.id) : answers[question.id] === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  className="choice min-h-14"
                  aria-pressed={selected}
                  onClick={() => (question.type === 'multi' ? toggleMulti(option.id) : selectSingle(option.id))}
                >
                  <span className="font-semibold">{option.label}</span>
                  {option.detail && <span className="text-sm text-[var(--color-muted)]">{option.detail}</span>}
                </button>
              )
            })}
          </div>
        )}

        {question.type === 'capacity' && (
          <div className="mt-6 grid gap-6">
            <fieldset>
              <legend className="mb-3 text-sm font-semibold">Hours a week the team spends on manual admin</legend>
              <div className="grid gap-3">
                {question.hoursOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className="choice min-h-14"
                    aria-pressed={answers.hours === option.id}
                    onClick={() => update('hours', option.id)}
                  >
                    <span className="font-semibold">{option.label}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <div>
              <p className="mb-3 text-sm font-semibold">
                What is an hour of team time worth to you? <span className="font-normal text-[var(--color-muted)]">(optional)</span>
              </p>
              <div className="grid gap-3 sm:grid-cols-[0.7fr_1.3fr]">
                <label className="block">
                  <span className="mb-1.5 block text-sm">Currency</span>
                  <input
                    className="field"
                    name="currency"
                    placeholder="Any currency"
                    value={answers.currency}
                    disabled={answers.skipHourlyValue}
                    onChange={(e) => update('currency', e.target.value)}
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm">Hourly value</span>
                  <input
                    className="field"
                    name="hourlyValue"
                    inputMode="decimal"
                    placeholder="Your own number"
                    value={answers.hourlyValue}
                    disabled={answers.skipHourlyValue}
                    onChange={(e) => {
                      update('skipHourlyValue', false)
                      update('hourlyValue', e.target.value)
                    }}
                  />
                </label>
              </div>
              <button
                type="button"
                className="choice mt-3 min-h-12"
                aria-pressed={answers.skipHourlyValue}
                onClick={() => {
                  setAnswers((current) => ({
                    ...current,
                    skipHourlyValue: !current.skipHourlyValue,
                    hourlyValue: current.skipHourlyValue ? current.hourlyValue : '',
                    currency: current.skipHourlyValue ? current.currency : '',
                  }))
                }}
              >
                <span className="font-semibold">Skip this number</span>
              </button>
            </div>

            <fieldset>
              <legend className="mb-3 text-sm font-semibold">#1 growth goal</legend>
              <div className="grid gap-3">
                {question.goalOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className="choice min-h-14"
                    aria-pressed={answers.goal === option.id}
                    onClick={() => update('goal', option.id)}
                  >
                    <span className="font-semibold">{option.label}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <button type="button" className="btn btn-secondary" onClick={goBack} disabled={step === 0}>
            Back
          </button>
          <button type="button" className="btn btn-primary" onClick={goNext} disabled={!isQuestionAnswered(question, answers)}>
            {answers.path && step === questions.length - 1 ? 'See preview' : 'Continue'}
          </button>
        </div>
      </section>
    )
  }

  if (status !== 'sent') {
    const preview = report.preview
    return (
      <div className="grid gap-5">
        <section className="card p-5 sm:p-7">
          <p className="eyebrow">Preview</p>
          <h2 className="section-title mt-3 text-3xl">{preview.headline}</h2>
          <p className="mt-3 text-[var(--color-muted)]">{report.overallMeaning}</p>
          {preview.slip && (
            <article className="mt-6 rounded-2xl border border-[var(--color-line)] bg-white p-5">
              <p className="text-sm font-semibold text-[var(--color-accent)]">From your answers</p>
              <p className="mt-2">{preview.slip}</p>
            </article>
          )}
          {answers.path === 'business' && !answers.websiteSkip && answers.website && siteCheckStatus === 'checking' && (
            <p className="mt-4 text-sm text-[var(--color-muted)]">Checking your homepage in the background…</p>
          )}
          <article className="mt-4 rounded-2xl border border-[var(--color-line)] bg-white p-5">
            <p className="text-sm font-semibold text-[var(--color-accent)]">First recommended move</p>
            <h3 className="mt-2 font-serif text-2xl tracking-tight">{preview.firstWorkflow.title}</h3>
            <p className="mt-3 text-[var(--color-muted)]">{preview.firstWorkflow.result}</p>
          </article>
          <div className="preview-lock mt-4 rounded-2xl border border-dashed border-[var(--color-line)] p-5">
            <p className="font-semibold">The full report is ready</p>
            <p className="mt-2 text-sm text-[var(--color-muted)]">
              Unlock the area scores, the remaining recommendations, the roadmap, and how we would do this together. Enter your name and email to see it on this page.
            </p>
          </div>
        </section>

        <form className="card p-5 sm:p-7" onSubmit={unlockReport} noValidate>
          <h2 className="font-serif text-2xl tracking-tight">Get the full report</h2>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            The full report stays on this page after you submit. The same report content is included if a copy is emailed.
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
          {answers.path === 'business' && (
            <label className="mt-4 block">
              <span className="mb-1.5 block text-sm font-semibold">
                Business name <span className="font-normal text-[var(--color-muted)]">(optional)</span>
              </span>
              <input className="field" name="company" autoComplete="organization" value={gate.company} onChange={(e) => setGate((current) => ({ ...current, company: e.target.value }))} />
            </label>
          )}
          <div className="hidden" aria-hidden="true">
            <label>
              Fax
              <input tabIndex={-1} autoComplete="off" value={gate.hp} onChange={(e) => setGate((current) => ({ ...current, hp: e.target.value }))} />
            </label>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button type="button" className="btn btn-secondary" onClick={() => setStep(questions.length - 1)}>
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
    <AuditReport
      report={report}
      lead={gate}
      emailStatus={emailStatus}
      downloadStatus={downloadStatus}
      onEmailReport={emailReport}
      onDownloadPdf={downloadPdf}
    />
  )
}
