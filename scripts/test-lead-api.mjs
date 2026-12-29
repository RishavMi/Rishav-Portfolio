import { processLeadRequest, resetRateLimitForTests } from '../api/_handler.js'
import { scoreAudit } from '../src/lib/audit.js'

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

function baseLead(overrides = {}) {
  return {
    source: 'contact',
    stage: 'initial',
    leadId: 'lead_test',
    name: 'Alex Rivera',
    email: 'alex@example.com',
    message: 'Inbox follow-up takes most of the week.',
    startedAt: Date.now() - 4000,
    hp: '',
    ...overrides,
  }
}

async function run() {
  resetRateLimitForTests()

  const scored = scoreAudit({
    role: 'owner',
    teamSize: 'small',
    tools: ['email', 'sheets', 'crm'],
    task: 'inbox',
    hours: '5to10',
    aiTried: 'occasional',
    goal: 'followthrough',
  })
  assert(scored.opportunities.length === 3, 'expected 3 opportunities')
  assert(scored.opportunities[0].id === 'inbox', 'inbox task should rank inbox first')
  assert(scored.opportunities[0].explanation.includes('about 5–10'), 'hours should quote the visitor input')

  const unset = await processLeadRequest({
    method: 'POST',
    headers: { 'x-forwarded-for': '203.0.113.10' },
    body: baseLead(),
    env: {},
    now: Date.now(),
  })
  assert(unset.status === 200 && unset.body.ok, 'unset integrations should still accept a valid lead')
  assert(unset.body.emailNotified === false, 'email should be skipped when EmailJS env is missing')
  assert(unset.body.integrations.sheet === 'skipped', 'sheet should skip when unset')
  assert(unset.body.integrations.telegram === 'skipped', 'telegram should skip when unset')

  const spam = await processLeadRequest({
    method: 'POST',
    headers: { 'x-forwarded-for': '203.0.113.11' },
    body: baseLead({ hp: 'bot' }),
    env: {},
    now: Date.now(),
  })
  assert(spam.status === 200 && spam.body.ignored, 'honeypot should be ignored')

  const tooFast = await processLeadRequest({
    method: 'POST',
    headers: { 'x-forwarded-for': '203.0.113.12' },
    body: baseLead({ startedAt: Date.now() }),
    env: {},
    now: Date.now(),
  })
  assert(tooFast.status === 400, 'too-fast submits should fail')

  const calls = []
  const fetchImpl = async (url, options) => {
    calls.push({ url, body: JSON.parse(options.body) })
    return { ok: true, status: 200, text: async () => 'OK' }
  }

  resetRateLimitForTests()
  const mocked = await processLeadRequest({
    method: 'POST',
    headers: { 'x-forwarded-for': '203.0.113.13' },
    body: baseLead({
      source: 'audit',
      quizAnswers: 'Role: Small business owner',
      topOpportunities: '1. Inbox and follow-up workflow',
      reportSummary: '1. Inbox and follow-up workflow: List the five messages you send most often.',
    }),
    env: {
      LEADS_SHEET_WEBHOOK_URL: 'https://example.test/sheet',
      LEADS_SHEET_SECRET: 'sheet-secret',
      TELEGRAM_BOT_TOKEN: 'tg-token',
      TELEGRAM_CHAT_ID: '123',
      EMAILJS_SERVICE_ID: 'service_test',
      EMAILJS_TEMPLATE_ID: 'template_notify',
      EMAILJS_PUBLIC_KEY: 'public_test',
      EMAILJS_PRIVATE_KEY: 'private_test',
      EMAILJS_AUTOREPLY_TEMPLATE_ID: 'template_reply',
    },
    now: Date.now(),
    fetchImpl,
  })

  assert(mocked.status === 200 && mocked.body.emailNotified, 'mocked integrations should notify by email')
  assert(calls.some((call) => call.url === 'https://example.test/sheet' && call.body.secret === 'sheet-secret'), 'sheet webhook should receive the secret')
  assert(calls.some((call) => String(call.url).includes('api.telegram.org')), 'telegram should be called')
  assert(calls.filter((call) => call.url.includes('emailjs.com')).length === 2, 'notify and auto-reply should both send')

  console.log('Lead API and audit scoring checks passed.')
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
