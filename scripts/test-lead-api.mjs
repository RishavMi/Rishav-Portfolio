import fs from 'node:fs'
import { PDFDocument } from 'pdf-lib'
import { processLeadRequest, processReportRequest, processSiteCheckRequest, resetRateLimitForTests } from '../api/_handler.js'
import { INDUSTRIES, PLAYBOOKS } from '../src/audit/catalog.js'
import { buildReport, isAuditComplete, questionsFor, summarizeReport } from '../src/lib/audit.js'
import { buildReportPdf } from '../api/_pdf.js'
import { analyzeHtml, checkSite, isPrivateIp, normalizeWebsiteUrl } from '../api/_sitecheck.js'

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

function mixedScores(playbook) {
  const pattern = [3, 2, 0, 1, 2, 1, 3, 2, 1, 0, 2, 3, 1, 0]
  return Object.fromEntries(
    playbook.questions.map((question, index) => [question.id, question.options.find((option) => option.score === pattern[index]).id]),
  )
}

function businessAnswers(industry, overrides = {}) {
  const playbook = PLAYBOOKS[industry]
  return {
    path: 'business',
    industry,
    websiteSkip: true,
    teamSize: 'small',
    customers: '10to30',
    customerValue: '400',
    currency: 'USD',
    skipCustomerValue: false,
    tools: ['google', 'sheets', 'whatsapp'],
    hours: '10to20',
    hourlyValue: '40',
    skipHourlyValue: false,
    goal: 'time',
    scores: mixedScores(playbook),
    company: 'Northwind Studio',
    ...overrides,
  }
}

function personalAnswers(overrides = {}) {
  return {
    path: 'personal',
    role: 'freelancer',
    ecosystem: ['google', 'notes'],
    hours: '6to12',
    goal: 'inbox',
    scores: mixedScores(PLAYBOOKS.personal),
    ...overrides,
  }
}

function assertReport(report, label) {
  assert(report.areas.length === 7, `${label} needs 7 areas`)
  assert(report.areas.every((area) => area.title && Number.isFinite(area.score)), `${label} areas need titles and scores`)
  assert(report.keyFindings.length === 3, `${label} needs 3 findings`)
  assert(new Set(report.keyFindings).size === 3, `${label} findings should be three distinct sentences`)
  assert(report.keyFindings.every((item) => !/scored\s+\d+\/100/i.test(item)), `${label} findings must not use the scored template`)
  assert(report.areas.every((area) => area.note && area.note.split(/\s+/).length >= 4 && area.note.split(/\s+/).length <= 6), `${label} heat-map notes should be 4-6 words`)
  assert(new Set(report.areas.map((area) => area.score)).size >= 3, `${label} mixed answers should produce differing area scores`)
  assert(report.workflows.length === 3, `${label} needs 3 automations`)
  assert(new Set(report.workflows.map((item) => item.area)).size === 3, `${label} top 3 must come from different areas`)
  assert(report.swot.strengths.length >= 2 && report.swot.weaknesses.length >= 2, `${label} SWOT should not be empty`)
  assert(report.swot.opportunities.length >= 2 && report.swot.threats.length >= 2, `${label} SWOT opportunities and threats should not be empty`)
  assert(report.plan30.length === 3, `${label} needs a 3-step plan`)
  const summary = summarizeReport(report)
  assert(!/\b(q\d+-\d|lt5|5to10|10to20)\b/.test(summary), `${label} summary should not leak raw option ids`)
  assert(report.answers.every((item) => item.label), `${label} every answer needs a readable label`)
  assert(report.keyFindings.every((item) => !item.includes('You chose')), `${label} findings should not paste raw option labels`)
  assert(report.workflows.every((item) => item.title && item.benefit && item.oneLiner), `${label} automations need title, trigger line, and benefit`)
  assert(report.cta.label.includes('Automation Roadmap Call'), `${label} needs the roadmap call CTA`)
}

async function run() {
  resetRateLimitForTests()

  for (const industry of INDUSTRIES) {
    const answers = businessAnswers(industry.id)
    assert(questionsFor(answers).length === 3 + 5 + 14, `${industry.id} flow should be path, industry, website, 5 context, 14 questions`)
    assert(isAuditComplete(answers), `${industry.id} sample answers should be complete`)
    const report = buildReport(answers)
    assertReport(report, industry.id)
    assert(report.cost && report.cost.monthlyLabel.includes('USD'), `${industry.id} cost should use visitor numbers`)
    const pdf = await buildReportPdf({ report, lead: { name: 'Alex Rivera', company: 'Northwind Studio' } })
    const pages = await PDFDocument.load(pdf)
    assert(pages.getPageCount() === 3, `${industry.id} PDF should be 3 pages`)
  }

  const personal = buildReport(personalAnswers())
  assert(isAuditComplete(personalAnswers()), 'personal sample answers should be complete')
  assert(questionsFor(personalAnswers()).length === 1 + 4 + 14, 'personal flow should be path, 4 context, 14 questions')
  assertReport(personal, 'personal')
  const personalPdf = await buildReportPdf({ report: personal, lead: { name: 'Alex Rivera' } })
  assert((await PDFDocument.load(personalPdf)).getPageCount() === 2, 'personal PDF should be 2 pages')

  const skippedCost = buildReport(businessAnswers('dental', { skipHourlyValue: true, hourlyValue: '' }))
  assert(skippedCost.cost === null, 'cost should hide when hourly value is skipped')

  const download = await processReportRequest({
    method: 'POST',
    body: { name: 'Alex Rivera', company: 'Northwind Studio', answers: businessAnswers('agency') },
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
  assert(unset.body.integrations.sheet === 'skipped', 'sheet should skip when unset')

  const spam = await processLeadRequest({
    method: 'POST',
    headers: { 'x-forwarded-for': '203.0.113.11' },
    body: baseLead({ hp: 'bot' }),
    env: {},
    now: Date.now(),
  })
  assert(spam.status === 200 && spam.body.ignored, 'honeypot should be ignored')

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
      message: 'Business automation audit.',
      company: 'Northwind Studio',
      answers: businessAnswers('home-services'),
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
      RESEND_API_KEY: 're_test',
      REPORT_FROM_EMAIL: 'Rishav Mishra <reports@rishavmishra.com>',
      REPLY_TO: 'rishavmishra1@gmail.com',
    },
    now: Date.now(),
    fetchImpl,
  })
  assert(mocked.status === 200 && mocked.body.emailNotified, 'mocked integrations should notify by email')
  assert(calls.some((call) => call.url === 'https://example.test/sheet' && call.body.secret === 'sheet-secret'), 'sheet webhook should receive the secret')
  assert(mocked.body.reportEmailed === true, 'Resend should email the PDF when configured')
  assert(String(mocked.body.pdfBase64 || '').length > 100, 'lead API should return the PDF for download')

  assert(isPrivateIp('127.0.0.1') && isPrivateIp('10.0.0.8') && !isPrivateIp('8.8.8.8'), 'private IP checks')
  assert(!normalizeWebsiteUrl('file:///etc/passwd').ok, 'non-http schemes must be rejected')
  assert(normalizeWebsiteUrl('northwind.example').url.protocol === 'https:', 'bare domains should default to https')

  const homepage = fs.readFileSync(new URL('./fixtures/northwind-homepage.html', import.meta.url), 'utf8')
  const contact = fs.readFileSync(new URL('./fixtures/northwind-contact.html', import.meta.url), 'utf8')
  const analysis = analyzeHtml(homepage, { url: 'https://northwind.example/', extraHtml: contact, elapsedMs: 420 })
  assert(analysis.flags.contactForm && !analysis.flags.booking, 'fixture site check detections')

  const dentalPages = {
    '/': fs.readFileSync(new URL('./fixtures/dental-home.html', import.meta.url), 'utf8'),
    '/contact': fs.readFileSync(new URL('./fixtures/dental-contact.html', import.meta.url), 'utf8'),
    '/about': fs.readFileSync(new URL('./fixtures/dental-about.html', import.meta.url), 'utf8'),
    '/services': fs.readFileSync(new URL('./fixtures/dental-services.html', import.meta.url), 'utf8'),
    '/work': fs.readFileSync(new URL('./fixtures/dental-work.html', import.meta.url), 'utf8'),
  }
  const live = await checkSite('https://northwind-dental.example/', {
    now: Date.parse('2026-12-29T00:00:00Z'),
    industry: 'dental',
    lookup: async () => [{ address: '93.184.216.34', family: 4 }],
    fetchImpl: async (url) => {
      const path = new URL(url).pathname
      if (path === '/book') {
        return { status: 404, headers: { get: () => 'text/html' }, text: async () => 'missing' }
      }
      return { status: 200, headers: { get: () => 'text/html' }, text: async () => dentalPages[path] || dentalPages['/'] }
    },
  })
  assert(live.ok, 'dental fixture check should succeed')
  assert(live.pagesChecked.includes('/contact') && live.pagesChecked.includes('/book'), 'site check should name the pages it checked')
  assert(live.topIssues.length >= 2, 'site check should rank major issues')
  assert(live.issues.some((item) => /contact page/i.test(item.text) && /no form|no detectable form/i.test(item.text)), 'contact page without a form should be reported')
  assert(live.issues.some((item) => /404/.test(item.text)), 'broken booking link should be reported')
  const withSite = buildReport(businessAnswers('dental', { websiteSkip: false, website: 'https://northwind-dental.example/', siteCheck: live }))
  assert(withSite.keyFindings.some((item) => live.topIssues.some((issue) => item === issue.text)), 'a top website issue should appear in the findings')
  assert(withSite.workflows.every((item) => item.howBuilt.includes('Make.com')), 'recommendations should name Make.com')
  assert(withSite.keyFindings.every((item) => !/scored\s+\d+\/100/i.test(item)), 'findings must stay specific')
  assert(summarizeReport(withSite).includes('northwind-dental.example'), 'summary should include the website')

  const blocked = await checkSite('http://127.0.0.1/', {
    lookup: async () => [{ address: '127.0.0.1', family: 4 }],
    fetchImpl: async () => {
      throw new Error('fetch should not run for a private address')
    },
  })
  assert(!blocked.ok && blocked.reason === 'blocked', 'localhost must be blocked before fetch')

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
