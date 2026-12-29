import { processLeadRequest, processReportRequest, resetRateLimitForTests } from '../api/_handler.js'
import { buildReport, summarizeReport } from '../src/lib/audit.js'
import { buildReportPdf } from '../api/_pdf.js'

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

  const business = buildReport({
    path: 'business',
    industry: 'services',
    teamSize: 'small',
    leads: 'whatsapp',
    replySpeed: 'next_day',
    sales: 'chat',
    invoicing: 'tool_chase',
    support: 'repeat',
    reporting: 'scramble',
    tools: ['email', 'whatsapp', 'sheets', 'accounting'],
    hours: '10to20',
    hourlyValue: '40',
    currency: 'USD',
    skipHourlyValue: false,
    goal: 'leads',
    company: 'Northwind Studio',
  })
  assert(business.path === 'business', 'expected business report')
  assert(business.areas.length === 5, 'expected 5 business areas')
  assert(business.workflows.length === 3, 'expected 3 business workflows')
  assert(business.cost && business.cost.monthlyLabel.includes('USD'), 'cost should use visitor hourly value')
  assert(summarizeReport(business).includes('Cost of doing nothing'), 'summary should include cost when provided')
  assert(business.swot.strengths.length > 0 && business.swot.threats.length > 0, 'business SWOT should be populated from answers')
  assert(business.executiveSummary.length >= 3, 'business report needs an executive summary')
  assert(business.areas.every((area) => !/tools named/i.test(area.finding)), 'findings should not repeat the tools list')
  assert(business.toolsLabel.includes('WhatsApp'), 'tools should be listed once on the report')
  const businessPdf = await buildReportPdf({ report: business, lead: { name: 'Alex Rivera', company: 'Northwind Studio' } })
  assert(businessPdf.subarray(0, 4).toString() === '%PDF', 'business PDF should be generated')
  assert(businessPdf.length > 2000, 'business PDF should contain report pages')
  assert(business.slips.some((item) => item.includes('next day') || item.includes('The next day') || item.toLowerCase().includes('next day')), 'slips should quote reply speed')

  const skipped = buildReport({
    path: 'business',
    industry: 'services',
    teamSize: 'small',
    leads: 'crm',
    replySpeed: 'hour',
    sales: 'tool',
    invoicing: 'auto',
    support: 'library',
    reporting: 'dashboard',
    tools: ['email', 'crm'],
    hours: 'lt5',
    hourlyValue: '',
    currency: '',
    skipHourlyValue: true,
    goal: 'time',
  })
  assert(skipped.cost === null, 'cost should hide when hourly value is skipped')

  const personal = buildReport({
    path: 'personal',
    role: 'independent',
    day: ['email', 'meetings', 'writing'],
    tools: ['email', 'calendar', 'docs'],
    aiTried: 'chat',
    comfort: 'medium',
    hours: '5to10',
    goal: 'time',
  })
  assert(personal.path === 'personal', 'expected personal report')
  assert(personal.workflows.length === 3, 'expected 3 personal setups')
  assert(personal.timeNote.includes('about 5–10'), 'personal time note should quote visitor hours')
  assert(summarizeReport(personal).includes('Personal AI productivity'), 'personal summary should include the score label')
  assert(personal.swot.opportunities.length > 0, 'personal SWOT should be populated from answers')
  const personalPdf = await buildReportPdf({ report: personal, lead: { name: 'Alex Rivera' } })
  assert(personalPdf.subarray(0, 4).toString() === '%PDF', 'personal PDF should be generated')

  const download = await processReportRequest({
    method: 'POST',
    body: {
      name: 'Alex Rivera',
      company: 'Northwind Studio',
      answers: {
        path: 'business',
        industry: 'services',
        teamSize: 'small',
        leads: 'whatsapp',
        replySpeed: 'next_day',
        sales: 'chat',
        invoicing: 'tool_chase',
        support: 'repeat',
        reporting: 'scramble',
        tools: ['email', 'whatsapp', 'sheets', 'accounting'],
        hours: '10to20',
        hourlyValue: '40',
        currency: 'USD',
        skipHourlyValue: false,
        goal: 'leads',
      },
    },
  })
  assert(download.status === 200 && download.pdf.subarray(0, 4).toString() === '%PDF', 'download endpoint should return a PDF')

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
  const longSummary = summarizeReport(business)
  const mocked = await processLeadRequest({
    method: 'POST',
    headers: { 'x-forwarded-for': '203.0.113.13' },
    body: baseLead({
      source: 'audit',
      message: 'Business automation audit. Automation Readiness: 34/100.',
      quizAnswers: 'Path: My business / team',
      topOpportunities: '1. New enquiry to first reply',
      reportSummary: longSummary,
      company: 'Northwind Studio',
      answers: {
        path: 'business',
        industry: 'services',
        teamSize: 'small',
        leads: 'whatsapp',
        replySpeed: 'next_day',
        sales: 'chat',
        invoicing: 'tool_chase',
        support: 'repeat',
        reporting: 'scramble',
        tools: ['email', 'whatsapp', 'sheets', 'accounting'],
        hours: '10to20',
        hourlyValue: '40',
        currency: 'USD',
        skipHourlyValue: false,
        goal: 'leads',
        company: 'Northwind Studio',
      },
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
      RESEND_API_KEY: 're_test',
      REPORT_FROM_EMAIL: 'Rishav Mishra <reports@rishavmishra.com>',
      REPLY_TO: 'rishavmishra1@gmail.com',
    },
    now: Date.now(),
    fetchImpl,
  })

  assert(mocked.status === 200 && mocked.body.emailNotified, 'mocked integrations should notify by email')
  assert(calls.some((call) => call.url === 'https://example.test/sheet' && call.body.secret === 'sheet-secret'), 'sheet webhook should receive the secret')
  assert(calls.some((call) => String(call.url).includes('api.telegram.org')), 'telegram should be called')
  const emailCalls = calls.filter((call) => call.url.includes('emailjs.com'))
  assert(emailCalls.length === 1, 'EmailJS auto-reply should skip when the PDF email is sent')
  assert(emailCalls[0].body.template_params.report_summary.includes('Cost of doing nothing'), 'Rishav notification should include the full report summary')
  assert(mocked.body.reportEmailed === true, 'Resend should email the PDF when configured')
  assert(String(mocked.body.pdfBase64 || '').length > 100, 'lead API should return the PDF for download')
  const resendCall = calls.find((call) => call.url === 'https://api.resend.com/emails')
  assert(resendCall && resendCall.body.attachments?.[0]?.content, 'Resend payload should include the PDF attachment')
  assert(resendCall.body.bcc?.includes('rishavmishra1@gmail.com'), 'Rishav should be on BCC')

  console.log('Lead API and audit scoring checks passed.')
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
