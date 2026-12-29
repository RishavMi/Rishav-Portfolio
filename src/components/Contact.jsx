import { useState } from 'react'
import {
  CONTACT_EMAIL,
  LINKEDIN_URL,
  MEETING_WINDOWS,
  PROJECT_TYPES,
} from '../config'
import { newLeadSession, submitLead } from '../lib/leads'
import AuditLink from './AuditLink'
import BookingLink from './BookingLink'
import { LinkedInIcon } from './Icons'
import PrivacyNote from './PrivacyNote'

const initialStep1 = {
  name: '',
  email: '',
  task: '',
  hp: '',
}

const initialStep2 = {
  phone: '',
  company: '',
  website: '',
  timezone: '',
  window: '',
  projectType: 'AI workflow & ops automation',
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function isPhone(value) {
  return /^[+]?[\d\s().-]{7,20}$/.test(value)
}

function validateStep1(form) {
  const errors = {}
  if (form.name.trim().length < 2) errors.name = 'Please enter your name.'
  if (!isEmail(form.email.trim())) errors.email = 'Please enter a valid email.'
  if (form.task.trim().length < 8) errors.task = 'Please share the task that eats most of your time.'
  return errors
}

function validateStep2(form) {
  const errors = {}
  if (form.phone.trim() && !isPhone(form.phone.trim())) {
    errors.phone = 'Use an international phone format, or leave this blank.'
  }
  return errors
}

function buildFollowupMessage(step1, step2) {
  return [
    step1.task.trim(),
    '',
    `Company: ${step2.company.trim() || 'Not provided'}`,
    `Website: ${step2.website.trim() || 'Not provided'}`,
    `Service interest: ${step2.projectType}`,
    `Time zone: ${step2.timezone || 'Not specified'}`,
    `Preferred meeting window: ${step2.window || 'Not specified'}`,
    `Phone: ${step2.phone.trim() || 'Not provided'}`,
  ].join('\n')
}

export default function Contact() {
  const [session] = useState(() => newLeadSession())
  const [step1, setStep1] = useState(initialStep1)
  const [step2, setStep2] = useState(initialStep2)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [stage, setStage] = useState('step1')

  function updateStep1(field, value) {
    setStep1((current) => ({ ...current, [field]: value }))
  }

  function updateStep2(field, value) {
    setStep2((current) => ({ ...current, [field]: value }))
  }

  async function onStep1(event) {
    event.preventDefault()
    if (step1.hp) return

    const nextErrors = validateStep1(step1)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setStatus('invalid')
      return
    }

    setStatus('sending')
    const result = await submitLead(
      {
        source: 'contact',
        stage: 'initial',
        name: step1.name.trim(),
        email: step1.email.trim(),
        message: step1.task.trim(),
        fallbackMessage: step1.task.trim(),
        hp: step1.hp,
      },
      session,
    )

    if (!result.ok) {
      setStatus('error')
      return
    }

    setStatus('sent')
    setStage('step2')
  }

  async function onStep2(event) {
    event.preventDefault()
    const nextErrors = validateStep2(step2)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setStatus('sending-step2')
    const result = await submitLead(
      {
        source: 'contact',
        stage: 'followup',
        leadId: session.leadId,
        name: step1.name.trim(),
        email: step1.email.trim(),
        phone: step2.phone.trim(),
        company: step2.company.trim(),
        website: step2.website.trim(),
        timezone: step2.timezone.trim(),
        meetingWindow: step2.window,
        serviceInterest: step2.projectType,
        message: buildFollowupMessage(step1, step2),
        fallbackMessage: buildFollowupMessage(step1, step2),
      },
      session,
    )

    setStatus(result.ok ? 'step2-sent' : 'step2-error')
    if (result.ok) setStage('done')
  }

  function skipStep2() {
    setStage('done')
    setStatus('sent')
  }

  return (
    <section id="contact" className="container-site py-16 lg:py-20">
      <div id="discovery" className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <p className="eyebrow">Start here</p>
          <h2 className="section-title mt-3 text-3xl sm:text-4xl">Get a free audit, or book a call</h2>
          <p className="mt-4 text-[var(--color-muted)]">
            The audit is the fastest way to see which workflows to automate first. If you already know you want to talk, book a 30-minute discovery call.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <AuditLink className="btn btn-primary">Get your free AI automation audit</AuditLink>
            <BookingLink className="btn btn-secondary">Book a call</BookingLink>
          </div>
          <p className="mt-4 text-sm text-[var(--color-muted)]">
            Prefer email? Write to{' '}
            <a className="font-semibold text-[var(--color-navy)]" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
            .
          </p>
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 font-semibold text-[var(--color-navy)] no-underline hover:text-[var(--color-accent)]"
          >
            <LinkedInIcon />
            Connect on LinkedIn
          </a>
        </div>

        {stage === 'step1' && (
          <form className="card p-5 sm:p-7" onSubmit={onStep1} noValidate>
            <h3 className="font-serif text-2xl tracking-tight">Send a short enquiry</h3>
            <p className="mt-2 text-sm text-[var(--color-muted)]">
              Name, email, and the task that eats most of your time. You can add optional details after this step.
            </p>
            <PrivacyNote>These details are used to reply to your enquiry.</PrivacyNote>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Name</span>
                <input className="field" name="name" autoComplete="name" value={step1.name} onChange={(e) => updateStep1('name', e.target.value)} />
                {errors.name && <span className="mt-1 block text-sm text-[#9b2c2c]">{errors.name}</span>}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Email</span>
                <input className="field" type="email" name="email" autoComplete="email" value={step1.email} onChange={(e) => updateStep1('email', e.target.value)} />
                {errors.email && <span className="mt-1 block text-sm text-[#9b2c2c]">{errors.email}</span>}
              </label>
            </div>

            <label className="mt-4 block">
              <span className="mb-1.5 block text-sm font-semibold">What task eats most of your time?</span>
              <textarea
                className="field min-h-28"
                name="task"
                value={step1.task}
                onChange={(e) => updateStep1('task', e.target.value)}
              />
              {errors.task && <span className="mt-1 block text-sm text-[#9b2c2c]">{errors.task}</span>}
            </label>

            <div className="hidden" aria-hidden="true">
              <label>
                Fax
                <input tabIndex={-1} autoComplete="off" value={step1.hp} onChange={(e) => updateStep1('hp', e.target.value)} />
              </label>
            </div>

            <button type="submit" className="btn btn-primary mt-6 w-full sm:w-auto" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending enquiry…' : 'Send enquiry'}
            </button>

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
        )}

        {stage === 'step2' && (
          <form className="card p-5 sm:p-7" onSubmit={onStep2} noValidate>
            <p className="rounded-lg bg-[var(--color-accent-soft)] px-4 py-3 text-[var(--color-accent-dark)]" role="status">
              Enquiry received. I will follow up by email.
            </p>
            <h3 className="mt-5 font-serif text-2xl tracking-tight">Optional details</h3>
            <p className="mt-2 text-sm text-[var(--color-muted)]">
              Add these if you want a more specific follow-up. You can skip this step.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Phone</span>
                <input className="field" type="tel" name="phone" autoComplete="tel" value={step2.phone} onChange={(e) => updateStep2('phone', e.target.value)} />
                {errors.phone && <span className="mt-1 block text-sm text-[#9b2c2c]">{errors.phone}</span>}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Company</span>
                <input className="field" name="company" autoComplete="organization" value={step2.company} onChange={(e) => updateStep2('company', e.target.value)} />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-semibold">Website</span>
                <input className="field" name="website" autoComplete="url" value={step2.website} onChange={(e) => updateStep2('website', e.target.value)} />
              </label>
            </div>

            <label className="mt-4 block">
              <span className="mb-1.5 block text-sm font-semibold">Service interest</span>
              <select className="field" value={step2.projectType} onChange={(e) => updateStep2('projectType', e.target.value)}>
                {PROJECT_TYPES.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </label>

            <label className="mt-4 block">
              <span className="mb-1.5 block text-sm font-semibold">Time zone</span>
              <input
                className="field"
                name="timezone"
                placeholder="e.g. GMT, CET, or your local time zone"
                value={step2.timezone}
                onChange={(e) => updateStep2('timezone', e.target.value)}
              />
            </label>

            <fieldset className="mt-5">
              <legend className="mb-2 text-sm font-semibold">Preferred meeting window</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {MEETING_WINDOWS.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    className="choice"
                    aria-pressed={step2.window === slot.id}
                    onClick={() => updateStep2('window', step2.window === slot.id ? '' : slot.id)}
                  >
                    <span className="font-semibold">{slot.label}</span>
                    <span className="text-xs text-[var(--color-muted)]">{slot.detail} local</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button type="submit" className="btn btn-primary" disabled={status === 'sending-step2'}>
                {status === 'sending-step2' ? 'Sending details…' : 'Send details'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={skipStep2}>
                Skip
              </button>
            </div>

            {status === 'step2-error' && (
              <p className="mt-4 rounded-lg bg-[#f8e8e6] px-4 py-3 text-[#9b2c2c]" role="alert">
                The first note was received, but these extra details did not send. Email{' '}
                <a className="font-semibold underline" href={`mailto:${CONTACT_EMAIL}`}>
                  {CONTACT_EMAIL}
                </a>{' '}
                or{' '}
                <BookingLink className="font-semibold underline">book a call</BookingLink>
                .
              </p>
            )}
          </form>
        )}

        {stage === 'done' && (
          <div className="card p-5 sm:p-7">
            <h3 className="font-serif text-2xl tracking-tight">Thanks, I have your note</h3>
            <p className="mt-3 text-[var(--color-muted)]">
              I will follow up by email. If you would rather pick a time now, book a discovery call.
            </p>
            <div className="mt-6">
              <BookingLink className="btn btn-primary">Book a call</BookingLink>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
