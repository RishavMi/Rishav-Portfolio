const RATE_WINDOW_MS = 10 * 60 * 1000
const RATE_MAX = 8
const MIN_SUBMIT_MS = 1500
const rateBuckets = new Map()

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^[+]?[\d\s().-]{7,20}$/

function json(status, body) {
  return { status, body }
}

function trim(value, max = 500) {
  return String(value || '')
    .trim()
    .slice(0, max)
}

function clientIp(headers = {}) {
  const forwarded = headers['x-forwarded-for'] || headers['X-Forwarded-For']
  if (typeof forwarded === 'string' && forwarded.trim()) return forwarded.split(',')[0].trim()
  return headers['x-real-ip'] || headers['X-Real-Ip'] || 'unknown'
}

function rateLimit(ip, now) {
  const current = rateBuckets.get(ip) || []
  const recent = current.filter((stamp) => now - stamp < RATE_WINDOW_MS)
  if (recent.length >= RATE_MAX) {
    rateBuckets.set(ip, recent)
    return false
  }
  recent.push(now)
  rateBuckets.set(ip, recent)
  return true
}

function envValue(env, key) {
  const value = env[key]
  return typeof value === 'string' ? value.trim() : ''
}

function validate(payload, now) {
  const errors = []
  const source = trim(payload.source, 20)
  const stage = trim(payload.stage, 20) || 'initial'
  const name = trim(payload.name, 120)
  const email = trim(payload.email, 160).toLowerCase()
  const message = trim(payload.message, 4000)
  const phone = trim(payload.phone, 40)
  const hp = trim(payload.hp, 200)
  const startedAt = Number(payload.startedAt)

  if (hp) errors.push('spam')
  if (source !== 'audit' && source !== 'contact') errors.push('source')
  if (stage !== 'initial' && stage !== 'followup') errors.push('stage')
  if (name.length < 2) errors.push('name')
  if (!EMAIL_RE.test(email)) errors.push('email')
  if (stage === 'initial' && message.length < 8) errors.push('message')
  if (phone && !PHONE_RE.test(phone)) errors.push('phone')
  if (stage === 'initial') {
    if (!Number.isFinite(startedAt) || now - startedAt < MIN_SUBMIT_MS) errors.push('timing')
    if (now - startedAt > 1000 * 60 * 60 * 12) errors.push('timing')
  }

  return {
    errors,
    lead: {
      timestamp: new Date(now).toISOString(),
      source,
      stage,
      leadId: trim(payload.leadId, 80),
      name,
      email,
      phone,
      company: trim(payload.company, 160),
      website: trim(payload.website, 200),
      timezone: trim(payload.timezone, 80),
      meetingWindow: trim(payload.meetingWindow, 80),
      serviceInterest: trim(payload.serviceInterest, 120),
      message,
      quizAnswers: trim(payload.quizAnswers, 4000),
      topOpportunities: trim(payload.topOpportunities, 2000),
      reportSummary: trim(payload.reportSummary, 2000),
      utmSource: trim(payload.utmSource, 120),
      utmMedium: trim(payload.utmMedium, 120),
      utmCampaign: trim(payload.utmCampaign, 120),
      referrer: trim(payload.referrer, 300),
      page: trim(payload.page, 200),
    },
  }
}

async function postJson(url, body, fetchImpl) {
  const response = await fetchImpl(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const text = await response.text()
  if (!response.ok) {
    throw new Error(`Request failed (${response.status}): ${text.slice(0, 180)}`)
  }
  return text
}

async function appendSheet(lead, env, fetchImpl) {
  const url = envValue(env, 'LEADS_SHEET_WEBHOOK_URL')
  if (!url) return { skipped: true }

  const secret = envValue(env, 'LEADS_SHEET_SECRET')
  await postJson(
    url,
    {
      secret,
      timestamp: lead.timestamp,
      source: lead.source,
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      company: lead.company,
      website: lead.website,
      timezone: lead.timezone,
      meetingWindow: lead.meetingWindow,
      serviceInterest: lead.serviceInterest,
      message: `[${lead.stage}${lead.leadId ? ` ${lead.leadId}` : ''}] ${lead.message}`.trim(),
      quizAnswers: lead.quizAnswers,
      topOpportunities: lead.topOpportunities,
      utmSource: lead.utmSource,
      utmMedium: lead.utmMedium,
      utmCampaign: lead.utmCampaign,
      referrer: lead.referrer,
      page: lead.page,
    },
    fetchImpl,
  )
  return { sent: true }
}

async function sendTelegram(lead, env, fetchImpl) {
  const token = envValue(env, 'TELEGRAM_BOT_TOKEN')
  const chatId = envValue(env, 'TELEGRAM_CHAT_ID')
  if (!token || !chatId) return { skipped: true }

  const lines = [
    `New ${lead.source} lead (${lead.stage})`,
    `Name: ${lead.name}`,
    `Email: ${lead.email}`,
    lead.phone ? `Phone: ${lead.phone}` : '',
    lead.company ? `Company: ${lead.company}` : '',
    lead.message ? `Note: ${lead.message}` : '',
    lead.topOpportunities ? `Opportunities: ${lead.topOpportunities}` : '',
    lead.utmSource || lead.utmCampaign ? `UTM: ${[lead.utmSource, lead.utmMedium, lead.utmCampaign].filter(Boolean).join(' / ')}` : '',
  ].filter(Boolean)

  await postJson(
    `https://api.telegram.org/bot${token}/sendMessage`,
    { chat_id: chatId, text: lines.join('\n') },
    fetchImpl,
  )
  return { sent: true }
}

async function sendEmailJs(templateId, params, env, fetchImpl) {
  const serviceId = envValue(env, 'EMAILJS_SERVICE_ID')
  const publicKey = envValue(env, 'EMAILJS_PUBLIC_KEY')
  const privateKey = envValue(env, 'EMAILJS_PRIVATE_KEY')
  if (!serviceId || !templateId || !publicKey) return { skipped: true }

  const payload = {
    service_id: serviceId,
    template_id: templateId,
    user_id: publicKey,
    template_params: params,
  }
  if (privateKey) payload.accessToken = privateKey

  await postJson('https://api.emailjs.com/api/v1.0/email/send', payload, fetchImpl)
  return { sent: true }
}

function notifyParams(lead) {
  return {
    name: lead.name,
    email: lead.email,
    title:
      lead.source === 'audit'
        ? `AI automation audit from ${lead.name}`
        : `New website inquiry from ${lead.name}`,
    message: [
      lead.message,
      '',
      `Source: ${lead.source} (${lead.stage})`,
      `Lead ID: ${lead.leadId || 'n/a'}`,
      `Company: ${lead.company || 'Not provided'}`,
      `Website: ${lead.website || 'Not provided'}`,
      `Phone: ${lead.phone || 'Not provided'}`,
      `Time zone: ${lead.timezone || 'Not specified'}`,
      `Meeting window: ${lead.meetingWindow || 'Not specified'}`,
      `Service interest: ${lead.serviceInterest || 'Not specified'}`,
      lead.quizAnswers ? `Quiz answers:\n${lead.quizAnswers}` : '',
      lead.topOpportunities ? `Top opportunities:\n${lead.topOpportunities}` : '',
      `UTM: ${[lead.utmSource, lead.utmMedium, lead.utmCampaign].filter(Boolean).join(' / ') || 'none'}`,
      `Referrer: ${lead.referrer || 'none'}`,
      `Page: ${lead.page || 'n/a'}`,
    ]
      .filter(Boolean)
      .join('\n'),
    from_name: lead.name,
    from_email: lead.email,
    from_phone: lead.phone || 'Not provided',
    reply_to: lead.email,
    report_summary: lead.reportSummary || '',
    calendly_link: 'https://calendly.com/rishavmishra1/discovery-call-with-rishav',
  }
}

function thankYouParams(lead) {
  const isAudit = lead.source === 'audit'
  return {
    name: lead.name,
    email: lead.email,
    to_email: lead.email,
    reply_to: 'rishavmishra1@gmail.com',
    title: isAudit ? 'Your AI automation audit' : 'Thanks for getting in touch',
    calendly_link: 'https://calendly.com/rishavmishra1/discovery-call-with-rishav',
    report_summary: lead.reportSummary || '',
    message: isAudit
      ? `Hi ${lead.name},\n\nHere is a short summary of your AI automation audit:\n\n${lead.reportSummary || lead.topOpportunities}\n\nIf you want to talk through the first step, book a discovery call:\nhttps://calendly.com/rishavmishra1/discovery-call-with-rishav\n\nRishav Mishra`
      : `Hi ${lead.name},\n\nThanks for the note. I will follow up by email. If you would rather pick a time now, book a discovery call:\nhttps://calendly.com/rishavmishra1/discovery-call-with-rishav\n\nRishav Mishra`,
  }
}

async function settle(label, promise) {
  try {
    return { label, ...(await promise) }
  } catch (error) {
    return { label, error: error.message || String(error) }
  }
}

export async function processLeadRequest({ method, headers, body, env = process.env, now = Date.now(), fetchImpl = fetch }) {
  if (method === 'OPTIONS') return json(204, {})
  if (method !== 'POST') return json(405, { ok: false, error: 'Method not allowed' })

  const payload = body && typeof body === 'object' ? body : {}
  const ip = clientIp(headers)
  if (!rateLimit(ip, now)) return json(429, { ok: false, error: 'Too many requests' })

  const { errors, lead } = validate(payload, now)
  if (errors.includes('spam')) return json(200, { ok: true, ignored: true, emailNotified: true })
  if (errors.length > 0) return json(400, { ok: false, error: 'Invalid submission', fields: errors })

  const notifyTemplate = envValue(env, 'EMAILJS_TEMPLATE_ID')
  const autoReplyTemplate = envValue(env, 'EMAILJS_AUTOREPLY_TEMPLATE_ID')

  const results = await Promise.all([
    settle('sheet', appendSheet(lead, env, fetchImpl)),
    settle('telegram', sendTelegram(lead, env, fetchImpl)),
  ])

  results.push(await settle('email', sendEmailJs(notifyTemplate, notifyParams(lead), env, fetchImpl)))
  if (lead.stage === 'initial') {
    results.push(await settle('autoreply', sendEmailJs(autoReplyTemplate, thankYouParams(lead), env, fetchImpl)))
  } else {
    results.push({ label: 'autoreply', skipped: true })
  }

  const emailResult = results.find((item) => item.label === 'email')
  const emailNotified = Boolean(emailResult?.sent)

  return json(200, {
    ok: true,
    leadId: lead.leadId,
    emailNotified,
    integrations: Object.fromEntries(
      results.map((item) => [
        item.label,
        item.error ? 'error' : item.skipped ? 'skipped' : item.sent ? 'sent' : 'skipped',
      ]),
    ),
  })
}

export function resetRateLimitForTests() {
  rateBuckets.clear()
}
