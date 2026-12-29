import fs from 'node:fs'
import { PDFDocument } from 'pdf-lib'
import { processLeadRequest, processReportRequest, processSiteCheckRequest, resetRateLimitForTests } from '../api/_handler.js'
import { BUSINESS_QUESTIONS, PERSONAL_QUESTIONS, buildReport, summarizeReport } from '../src/lib/audit.js'
import { BUSINESS_COPY, PERSONAL_COPY, allOptionSentences } from '../src/lib/audit-copy.js'
import { buildReportPdf } from '../api/_pdf.js'
import {
  analyzeHtml,
  buildSiteCheckResult,
  checkSite,
  isPrivateIp,
  normalizeWebsiteUrl,
} from '../api/_sitecheck.js'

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
  assert(business.areas[0].finding.includes('WhatsApp') || business.areas.some((area) => area.finding.includes('WhatsApp') || area.finding.includes('next day')), 'findings should use full sentences')
  assert(!summarizeReport(business).includes('Leads arrive by mostly'), 'report copy must not paste raw labels into sentences')
  assert(business.swot.opportunities.every((item) => item.split(' ').length >= 6), 'opportunities should be full sentences')
  assert(business.swot.strengths.length >= 2 && business.swot.strengths.length <= 3, 'SWOT strengths should stay short')
  assert(business.keyFindings.length === 3, 'report should lead with 3 key findings')

  const rawLabels = [
    ...BUSINESS_QUESTIONS.flatMap((question) => (question.options || question.hoursOptions || []).concat(question.goalOptions || []).map((option) => option.label)),
    ...PERSONAL_QUESTIONS.flatMap((question) => (question.options || []).map((option) => option.label)),
  ]
  for (const row of allOptionSentences()) {
    assert(row.sentence && row.sentence.trim().length > 2, `missing copy for ${row.path} ${row.group} ${row.id}`)
    if (row.path !== 'tools') {
      assert(/[.!]$/.test(row.sentence), `copy should be a sentence: ${row.group} ${row.id}`)
      assert(!rawLabels.includes(row.sentence), `copy should not be the raw label: ${row.sentence}`)
    }
  }
  for (const question of BUSINESS_QUESTIONS) {
    const options = question.options || []
    for (const option of options) {
      if (question.id === 'tools' || question.id === 'industry' || question.id === 'teamSize') continue
      const map = BUSINESS_COPY[question.id]
      if (!map) continue
      assert(map[option.id], `missing business sentence for ${question.id}:${option.id}`)
    }
  }
  for (const question of PERSONAL_QUESTIONS) {
    if (question.type === 'multi' && question.id === 'tools') continue
    const options = question.options || []
    for (const option of options) {
      const map = PERSONAL_COPY[question.id]
      if (!map) continue
      assert(map[option.id], `missing personal sentence for ${question.id}:${option.id}`)
    }
  }
  const businessPdf = await buildReportPdf({ report: business, lead: { name: 'Alex Rivera', company: 'Northwind Studio' } })
  assert(businessPdf.subarray(0, 4).toString() === '%PDF', 'business PDF should be generated')
  assert(businessPdf.length > 2000, 'business PDF should contain report pages')
  const businessPages = await PDFDocument.load(businessPdf)
  assert(businessPages.getPageCount() <= 3, 'business PDF should be at most 3 pages')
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
  assert(personal.timeNote.includes('5 to 10') || personal.timeNote.includes('5–10'), 'personal time note should quote visitor hours')
  assert(summarizeReport(personal).includes('Personal AI productivity'), 'personal summary should include the score label')
  assert(personal.swot.opportunities.length > 0, 'personal SWOT should be populated from answers')
  const personalPdf = await buildReportPdf({ report: personal, lead: { name: 'Alex Rivera' } })
  assert(personalPdf.subarray(0, 4).toString() === '%PDF', 'personal PDF should be generated')
  const personalPages = await PDFDocument.load(personalPdf)
  assert(personalPages.getPageCount() <= 2, 'personal PDF should be at most 2 pages')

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
        websiteSkip: true,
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
        websiteSkip: true,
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

  assert(isPrivateIp('127.0.0.1') && isPrivateIp('10.0.0.8') && isPrivateIp('192.168.1.1') && isPrivateIp('::1'), 'private IPs must be blocked')
  assert(!isPrivateIp('8.8.8.8'), 'public IPs should be allowed')
  assert(!normalizeWebsiteUrl('file:///etc/passwd').ok, 'non-http schemes must be rejected')
  assert(normalizeWebsiteUrl('northwind.example').url.protocol === 'https:', 'bare domains should default to https')

  const homepage = fs.readFileSync(new URL('./fixtures/northwind-homepage.html', import.meta.url), 'utf8')
  const contact = fs.readFileSync(new URL('./fixtures/northwind-contact.html', import.meta.url), 'utf8')
  const full = fs.readFileSync(new URL('./fixtures/full-capture-homepage.html', import.meta.url), 'utf8')
  const bare = fs.readFileSync(new URL('./fixtures/bare-homepage.html', import.meta.url), 'utf8')

  const northwind = analyzeHtml(homepage, { url: 'https://northwind.example/', extraHtml: contact, elapsedMs: 420 })
  assert(northwind.flags.https && northwind.flags.viewport && northwind.flags.title && northwind.flags.description, 'northwind fixture should have basic page tags')
  assert(northwind.flags.emailOrPhone && northwind.flags.analytics && northwind.flags.jsonLd && northwind.flags.social, 'northwind fixture should show contact, analytics, schema, and social')
  assert(northwind.flags.contactForm, 'linked contact page should count as a contact form')
  assert(!northwind.flags.booking && !northwind.flags.liveChat && !northwind.flags.whatsapp, 'northwind fixture should miss booking, chat, and WhatsApp')

  const captured = analyzeHtml(full, { url: 'https://harborpine.example/' })
  assert(captured.flags.booking && captured.flags.liveChat && captured.flags.whatsapp && captured.flags.newsletter, 'full fixture should detect booking, chat, WhatsApp, and email capture')
  assert(captured.flags.crm && captured.flags.ecommerce, 'full fixture should detect CRM and ecommerce markers')

  const empty = analyzeHtml(bare, { url: 'http://bare.example/' })
  assert(!empty.flags.https && !empty.flags.viewport && !empty.flags.contactForm, 'bare fixture should miss HTTPS, viewport, and a form')

  const siteCheck = buildSiteCheckResult({
    url: 'https://northwind.example/',
    finalUrl: 'https://northwind.example/',
    analysis: northwind,
    checkedOn: new Date('2026-12-29T00:00:00Z'),
    contactChecked: true,
  })
  const withSite = buildReport({
    path: 'business',
    industry: 'services',
    website: 'https://northwind.example/',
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
    siteCheck,
  })
  assert(withSite.keyFindings.some((item) => item.includes('We checked your homepage on')), 'findings should say when the homepage was checked')
  const failedCheckReport = buildReport({
    path: 'business',
    industry: 'services',
    website: 'https://northwind.example/',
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
    siteCheck: { ok: false, skipped: false, note: 'We could not check the homepage. The rest of this report uses your answers only.' },
  })
  assert(!failedCheckReport.keyFindings.some((item) => /could not check/i.test(item)), 'a failed website check should not take a key-finding slot')
  assert(withSite.swot.weaknesses.some((item) => /booking|office hours|WhatsApp|chat/i.test(item)), 'SWOT should include a website-check gap')
  assert(summarizeReport(withSite).includes('northwind.example'), 'summary should include the website')
  const sitePdf = await buildReportPdf({ report: withSite, lead: { name: 'Alex Rivera', company: 'Northwind Studio' } })
  const sitePages = await PDFDocument.load(sitePdf)
  assert(sitePages.getPageCount() === 3, 'business PDF with a website check should be 3 pages')

  const blocked = await checkSite('http://127.0.0.1/', {
    lookup: async () => [{ address: '127.0.0.1', family: 4 }],
    fetchImpl: async () => {
      throw new Error('fetch should not run for a private address')
    },
  })
  assert(!blocked.ok && blocked.reason === 'blocked', 'localhost must be blocked before fetch')

  const fetched = []
  const mockFetch = async (url) => {
    fetched.push(url)
    const html = String(url).includes('/contact') ? contact : homepage
    return {
      status: 200,
      headers: { get: (name) => (name.toLowerCase() === 'content-type' ? 'text/html' : '') },
      text: async () => html,
    }
  }
  const live = await checkSite('northwind.example', {
    now: Date.parse('2026-12-29T00:00:00Z'),
    lookup: async () => [{ address: '93.184.216.34', family: 4 }],
    fetchImpl: mockFetch,
  })
  assert(live.ok && live.flags.contactForm, 'mocked homepage plus contact page should produce a successful check')
  assert(fetched.some((url) => String(url).includes('northwind.example')), 'site check should fetch the homepage')

  resetRateLimitForTests()
  const endpoint = await processSiteCheckRequest({
    method: 'POST',
    headers: { 'x-forwarded-for': '203.0.113.40' },
    body: { website: 'http://localhost/' },
    now: Date.now(),
    lookup: async () => [{ address: '127.0.0.1', family: 4 }],
    fetchImpl: async () => {
      throw new Error('blocked hosts must not be fetched')
    },
  })
  assert(endpoint.status === 200 && endpoint.body.siteCheck.ok === false, 'site-check endpoint should refuse local addresses politely')

  console.log('Lead API and audit scoring checks passed.')
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
