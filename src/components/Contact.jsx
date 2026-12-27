import { useMemo, useState } from 'react'
import emailjs from '@emailjs/browser'
import {
  CONTACT_EMAIL,
  EMAILJS,
  LINKEDIN_URL,
  MEETING_WINDOWS,
  PROJECT_TYPES,
} from '../config'
import BookingLink from './BookingLink'
import { LinkedInIcon } from './Icons'

const initialForm = {
  name: '',
  email: '',
  company: '',
  phone: '',
  projectType: 'AI workflow & ops automation',
  timezone: '',
  window: '',
  message: '',
  website: '',
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function isPhone(value) {
  return /^[+]?[\d\s().-]{7,20}$/.test(value)
}

function validate(form) {
  const errors = {}
  if (form.name.trim().length < 2) errors.name = 'Please enter your name.'
  if (!isEmail(form.email.trim())) errors.email = 'Please enter a valid work email.'
  if (form.phone.trim() && !isPhone(form.phone.trim())) {
    errors.phone = 'Use an international phone format, or leave this blank.'
  }
  if (form.message.trim().length < 10) errors.message = 'Please share a short note about the project.'
  return errors
}

function buildMailto(form) {
  const subject = encodeURIComponent(`Project inquiry from ${form.name}`)
  const body = encodeURIComponent(
    [
      `Name: ${form.name}`,
      `Work email: ${form.email}`,
      `Company / website: ${form.company || 'Not provided'}`,
      `Phone: ${form.phone || 'Not provided'}`,
      `Project type: ${form.projectType}`,
      `Time zone: ${form.timezone || 'Not specified'}`,
      `Preferred window: ${form.window || 'Not specified'}`,
      '',
      form.message,
    ].join('\n'),
  )
  return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`
}

export default function Contact() {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const mailtoHref = useMemo(() => buildMailto(form), [form])

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function onSubmit(event) {
    event.preventDefault()
    if (form.website) return

    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setStatus('invalid')
      return
    }

    setStatus('sending')

    const composedMessage = [
      form.message.trim(),
      '',
      `Company / website: ${form.company.trim() || 'Not provided'}`,
      `Project type: ${form.projectType}`,
      `Time zone: ${form.timezone || 'Not specified'}`,
      `Preferred window: ${form.window || 'Not specified'}`,
      `Phone: ${form.phone.trim() || 'Not provided'}`,
    ].join('\n')

    try {
      await emailjs.send(
        EMAILJS.serviceId,
        EMAILJS.templateId,
        {
          from_name: form.name.trim(),
          from_email: form.email.trim(),
          from_phone: form.phone.trim() || 'Not provided',
          message: composedMessage,
        },
        EMAILJS.publicKey,
      )
      setStatus('sent')
      setForm(initialForm)
    } catch {
      setStatus('error')
    }
  }

  return (
    <section id="contact" className="container-site py-16 lg:py-20">
      <div id="discovery" className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <p className="eyebrow">Discovery call</p>
          <h2 className="section-title mt-3 text-3xl sm:text-4xl">Book a 30-Min Discovery Call</h2>
          <p className="mt-4 text-[var(--color-muted)]">
            Choose a time that works in your time zone. If you would rather send a note first, use the inquiry form.
          </p>
          <div className="mt-6">
            <BookingLink className="btn btn-primary">Book a 30-Min Discovery Call</BookingLink>
          </div>
          <p className="mt-4 text-sm text-[var(--color-muted)]">
            Opens Calendly in a new tab. Prefer email? Write to{' '}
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

        <form className="card p-5 sm:p-7" onSubmit={onSubmit} noValidate>
          <h3 className="font-serif text-2xl tracking-tight">Send a project inquiry</h3>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            Share a few details and I will follow up by email. Phone, company, time zone, and meeting window are optional.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Name</span>
              <input className="field" name="name" autoComplete="name" value={form.name} onChange={(e) => update('name', e.target.value)} />
              {errors.name && <span className="mt-1 block text-sm text-[#9b2c2c]">{errors.name}</span>}
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Work email</span>
              <input className="field" type="email" name="email" autoComplete="email" value={form.email} onChange={(e) => update('email', e.target.value)} />
              {errors.email && <span className="mt-1 block text-sm text-[#9b2c2c]">{errors.email}</span>}
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Company / website <span className="font-normal text-[var(--color-muted)]">(optional)</span></span>
              <input className="field" name="company" autoComplete="organization" value={form.company} onChange={(e) => update('company', e.target.value)} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Phone <span className="font-normal text-[var(--color-muted)]">(optional)</span></span>
              <input className="field" type="tel" name="phone" autoComplete="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
              {errors.phone && <span className="mt-1 block text-sm text-[#9b2c2c]">{errors.phone}</span>}
            </label>
          </div>

          <label className="mt-4 block">
            <span className="mb-1.5 block text-sm font-semibold">Project type</span>
            <select className="field" value={form.projectType} onChange={(e) => update('projectType', e.target.value)}>
              {PROJECT_TYPES.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </label>

          <label className="mt-5 block">
            <span className="mb-1.5 block text-sm font-semibold">
              Time zone <span className="font-normal text-[var(--color-muted)]">(optional)</span>
            </span>
            <input
              className="field"
              name="timezone"
              placeholder="e.g. GMT, CET, or your local time zone"
              value={form.timezone}
              onChange={(e) => update('timezone', e.target.value)}
            />
          </label>

          <fieldset className="mt-5">
            <legend className="mb-2 text-sm font-semibold">
              Preferred meeting window <span className="font-normal text-[var(--color-muted)]">(optional)</span>
            </legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {MEETING_WINDOWS.map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  className="choice"
                  aria-pressed={form.window === slot.id}
                  onClick={() => update('window', form.window === slot.id ? '' : slot.id)}
                >
                  <span className="font-semibold">{slot.label}</span>
                  <span className="text-xs text-[var(--color-muted)]">{slot.detail} local</span>
                </button>
              ))}
            </div>
          </fieldset>

          <label className="mt-5 block">
            <span className="mb-1.5 block text-sm font-semibold">Message</span>
            <textarea
              className="field min-h-32"
              name="message"
              value={form.message}
              onChange={(e) => update('message', e.target.value)}
            />
            {errors.message && <span className="mt-1 block text-sm text-[#9b2c2c]">{errors.message}</span>}
          </label>

          <div className="hidden" aria-hidden="true">
            <label>
              Company website
              <input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => update('website', e.target.value)} />
            </label>
          </div>

          <button type="submit" className="btn btn-primary mt-6 w-full sm:w-auto" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending inquiry…' : 'Send inquiry'}
          </button>

          {status === 'sent' && (
            <p className="mt-4 rounded-lg bg-[var(--color-accent-soft)] px-4 py-3 text-[var(--color-accent-dark)]" role="status">
              Inquiry received. I will follow up by email.
            </p>
          )}
          {status === 'error' && (
            <p className="mt-4 rounded-lg bg-[#f8e8e6] px-4 py-3 text-[#9b2c2c]" role="alert">
              The form could not send just now.{' '}
              <a className="font-semibold underline" href={mailtoHref}>
                Send the same inquiry by email
              </a>
              .
            </p>
          )}
        </form>
      </div>
    </section>
  )
}
