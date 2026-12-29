import emailjs from '@emailjs/browser'
import { EMAILJS } from '../config'
import { trackLeadEvent } from './analytics'
import { getAttribution } from './utm'

function createLeadId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `lead_${Date.now()}_${Math.random().toString(16).slice(2)}`
}

export function newLeadSession() {
  return {
    leadId: createLeadId(),
    startedAt: Date.now(),
  }
}

async function postLead(payload) {
  const response = await fetch('/api/lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  let data = {}
  try {
    data = await response.json()
  } catch {
    data = {}
  }

  if (!response.ok || !data.ok) {
    const error = new Error(data.error || 'Lead API request failed')
    error.status = response.status
    throw error
  }

  return data
}

export async function sendEmailFallback({ name, email, phone, title, message }) {
  await emailjs.send(
    EMAILJS.serviceId,
    EMAILJS.templateId,
    {
      name,
      email,
      title,
      message,
      from_name: name,
      from_email: email,
      from_phone: phone || 'Not provided',
      reply_to: email,
    },
    EMAILJS.publicKey,
  )
}

export async function submitLead(fields, session) {
  const attribution = getAttribution()
  const payload = {
    ...fields,
    leadId: fields.leadId || session.leadId,
    startedAt: session.startedAt,
    hp: fields.hp || '',
    utmSource: attribution.utmSource,
    utmMedium: attribution.utmMedium,
    utmCampaign: attribution.utmCampaign,
    referrer: attribution.referrer,
    page: typeof window !== 'undefined' ? window.location.pathname : fields.page || '',
  }

  try {
    const result = await postLead(payload)
    if (!result.emailNotified && fields.stage !== 'followup') {
      try {
        await sendEmailFallback({
          name: fields.name,
          email: fields.email,
          phone: fields.phone,
          title: fields.deepAudit
            ? `HOT LEAD: deep audit completed — ${fields.name}`
            : fields.source === 'audit'
              ? `AI automation audit from ${fields.name}`
              : `New website inquiry from ${fields.name}`,
          message: fields.fallbackMessage || fields.message || '',
        })
      } catch {
        // The API already accepted the lead. Browser EmailJS is only a backup notice.
      }
    }
    trackLeadEvent(fields.source === 'audit' ? 'generate_lead_audit' : 'generate_lead_contact', {
      lead_source: fields.source,
      lead_stage: fields.stage || 'initial',
    })
    return {
      ok: true,
      via: result.emailNotified ? 'api' : 'api+emailjs',
      reportEmailed: Boolean(result.reportEmailed),
      pdfBase64: result.pdfBase64 || '',
      pdfName: result.pdfName || '',
    }
  } catch {
    if (fields.stage === 'followup') {
      try {
        await sendEmailFallback({
          name: fields.name,
          email: fields.email,
          phone: fields.phone,
          title: fields.deepAudit ? `HOT LEAD: deep audit completed — ${fields.name}` : `Follow-up details from ${fields.name}`,
          message: fields.fallbackMessage || fields.message || '',
        })
        trackLeadEvent('generate_lead_contact', { lead_source: 'contact', lead_stage: 'followup' })
        return { ok: true, via: 'emailjs' }
      } catch {
        return { ok: false }
      }
    }

    try {
      await sendEmailFallback({
        name: fields.name,
        email: fields.email,
        phone: fields.phone,
        title: fields.deepAudit
          ? `HOT LEAD: deep audit completed — ${fields.name}`
          : fields.source === 'audit'
            ? `AI automation audit from ${fields.name}`
            : `New website inquiry from ${fields.name}`,
        message: fields.fallbackMessage || fields.message || '',
      })
      trackLeadEvent(fields.source === 'audit' ? 'generate_lead_audit' : 'generate_lead_contact', {
        lead_source: fields.source,
        lead_stage: fields.stage || 'initial',
      })
      return { ok: true, via: 'emailjs' }
    } catch {
      return { ok: false }
    }
  }
}
