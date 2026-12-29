import fs from 'node:fs'
import { PDFDocument } from 'pdf-lib'
import { processLeadRequest, processReportRequest, processSiteCheckRequest, resetRateLimitForTests } from '../api/_handler.js'
import { INDUSTRIES, PLAYBOOKS } from '../src/audit/catalog.js'
import { buildReport, deepQuestionsFor, isAuditComplete, isDeepAuditComplete, questionsFor, summarizeReport } from '../src/lib/audit.js'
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

function mixedScores(playbook, { deep = false } = {}) {
  const corePattern = [3, 0, 2, 1, 2, 0, 1]
  const deepPattern = [1, 3, 0, 2, 1, 3, 0]
  const questions = playbook.questions.filter((question) => (deep ? true : question.core))
  return Object.fromEntries(
    questions.map((question) => {
      const areaIndex = playbook.areas.findIndex((area) => area.id === question.area)
      const score = question.core ? corePattern[areaIndex] : deepPattern[areaIndex]
      return [question.id, question.options.find((option) => option.score === score).id]
    }),
  )
}

function businessAnswers(industry, overrides = {}) {
  const playbook = PLAYBOOKS[industry]
  return {
    path: 'business',
    industry,
    websiteSkip: true,
    teamSize: 'small',
    hours: '10to20',
    hourlyValue: '40',
    currency: 'USD',
    skipHourlyValue: false,
    scores: mixedScores(playbook),
    company: 'Northwind Studio',
    ...overrides,
  }
}

function deepBusinessAnswers(industry, overrides = {}) {
  const playbook = PLAYBOOKS[industry]
  return businessAnswers(industry, {
    customers: '10to30',
    customerValue: '400',
    skipCustomerValue: false,
    tools: ['google', 'sheets', 'whatsapp'],
    goal: 'time',
    scores: mixedScores(playbook, { deep: true }),
    deepAudit: true,
    ...overrides,
  })
}

function personalAnswers(overrides = {}) {
  return {
    path: 'personal',
    hours: '6to12',
    scores: mixedScores(PLAYBOOKS.personal),
    ...overrides,
  }
}

function deepPersonalAnswers(overrides = {}) {
  return personalAnswers({
    role: 'freelancer',
    ecosystem: ['google', 'notes'],
    goal: 'inbox',
    scores: mixedScores(PLAYBOOKS.personal, { deep: true }),
    deepAudit: true,
    ...overrides,
  })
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
    const playbook = PLAYBOOKS[industry.id]
    const coreQuestions = playbook.questions.filter((question) => question.core)
    assert(coreQuestions.length === 7, `${industry.id} should mark exactly 7 core questions`)
    assert(new Set(coreQuestions.map((question) => question.area)).size === 7, `${industry.id} core questions should cover every area once`)
    const answers = businessAnswers(industry.id)
    const flow = questionsFor(answers)
    const industryQuestions = flow.filter((question) => question.id?.startsWith('Q'))
    assert(flow.length === 3 + 2 + 7, `${industry.id} core flow should be path, industry, website, 2 context, 7 questions`)
    assert(industryQuestions.length === 7, `${industry.id} core flow should ask 7 industry questions`)
    assert(new Set(industryQuestions.map((question) => question.area)).size === 7, `${industry.id} core industry questions should be one per area`)
    assert(!flow.some((question) => ['volume', 'tools', 'goal'].includes(question.id)), `${industry.id} core flow should not ask moved context questions`)
    assert(isAuditComplete(answers), `${industry.id} core answers should be complete`)
    assert(!isDeepAuditComplete(answers), `${industry.id} core answers should not count as a deep audit`)
    const report = buildReport(answers)
    assertReport(report, industry.id)
    assert(report.cost && report.cost.monthlyLabel.includes('USD'), `${industry.id} cost should use visitor numbers`)
    assert(report.company === 'Northwind Studio', `${industry.id} report should keep the entered business name`)
    assert(report.websiteSkip && !report.website, `${industry.id} skipped website should stay empty`)
    assert(summarizeReport(report).includes('Website: not provided'), `${industry.id} summary should say when the website was not provided`)
    const pdf = await buildReportPdf({ report, lead: { name: 'Alex Rivera', company: 'Northwind Studio' } })
    const pages = await PDFDocument.load(pdf)
    assert(pages.getPageCount() === 3, `${industry.id} PDF should be 3 pages`)

    const deepAnswers = deepBusinessAnswers(industry.id)
    const deepFlow = deepQuestionsFor(deepAnswers)
    assert(deepFlow.filter((question) => question.id?.startsWith('Q')).length === 7, `${industry.id} deep flow should ask the remaining 7 industry questions`)
    assert(isDeepAuditComplete(deepAnswers), `${industry.id} deep answers should be complete`)
    const deepReport = buildReport(deepAnswers)
    assertReport(deepReport, `${industry.id} deep`)
    assert(deepReport.deepAudit, `${industry.id} deep report should be flagged`)
    assert(deepReport.areas.some((area, index) => area.score !== report.areas[index].score), `${industry.id} deep answers should be able to change area scores`)
  }

  const personal = buildReport(personalAnswers())
  assert(isAuditComplete(personalAnswers()), 'personal core answers should be complete')
  assert(questionsFor(personalAnswers()).length === 1 + 1 + 7, 'personal core flow should be path, hours, 7 questions')
  assert(questionsFor(personalAnswers()).filter((question) => question.id?.startsWith('PQ')).length === 7, 'personal core flow should ask 7 questions, one per area')
  assertReport(personal, 'personal')
  const personalPdf = await buildReportPdf({ report: personal, lead: { name: 'Alex Rivera' } })
  assert((await PDFDocument.load(personalPdf)).getPageCount() === 2, 'personal PDF should be 2 pages')
  const deepPersonal = buildReport(deepPersonalAnswers())
  assert(isDeepAuditComplete(deepPersonalAnswers()), 'personal deep answers should be complete')
  assert(deepQuestionsFor(deepPersonalAnswers()).filter((question) => question.id?.startsWith('PQ')).length === 7, 'personal deep flow should ask the remaining 7 questions')
  assertReport(deepPersonal, 'personal deep')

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
  const sheet = calls.find((call) => call.url === 'https://example.test/sheet')
  assert(sheet?.body?.name === 'Alex Rivera' && sheet.body.company === 'Northwind Studio', 'sheet row should include the entered name and business name')
  assert(sheet.body.website === 'not provided', 'sheet row should say when the website was not provided')
  const telegramNotice = calls.find((call) => String(call.url).includes('api.telegram.org'))
  assert(telegramNotice?.body?.text?.includes('Business: Northwind Studio'), 'telegram should include the business name')
  assert(telegramNotice.body.text.includes('Website: not provided'), 'telegram should say when the website was not provided')

  resetRateLimitForTests()
  const missingCompany = await processLeadRequest({
    method: 'POST',
    headers: { 'x-forwarded-for': '203.0.113.15' },
    body: baseLead({
      source: 'audit',
      message: 'Business automation audit.',
      answers: businessAnswers('dental'),
    }),
    env: {},
    now: Date.now(),
  })
  assert(missingCompany.status === 400 && missingCompany.body.fields?.includes('company'), 'business audit should require the business name')

  resetRateLimitForTests()
  const deepCalls = []
  const deepFetch = async (url, options) => {
    deepCalls.push({ url, body: JSON.parse(options.body) })
    return { ok: true, status: 200, text: async () => 'OK' }
  }
  const deepLead = await processLeadRequest({
    method: 'POST',
    headers: { 'x-forwarded-for': '203.0.113.14' },
    body: baseLead({
      source: 'audit',
      stage: 'followup',
      deepAudit: true,
      message: 'deep audit completed. Business automation audit.',
      company: 'Northwind Studio',
      answers: deepBusinessAnswers('dental'),
    }),
    env: {
      TELEGRAM_BOT_TOKEN: 'tg-token',
      TELEGRAM_CHAT_ID: '123',
      EMAILJS_SERVICE_ID: 'service_test',
      EMAILJS_TEMPLATE_ID: 'template_notify',
      EMAILJS_PUBLIC_KEY: 'public_test',
      EMAILJS_PRIVATE_KEY: 'private_test',
    },
    now: Date.now(),
    fetchImpl: deepFetch,
  })
  assert(deepLead.status === 200 && deepLead.body.ok, 'deep audit lead should be accepted')
  const telegram = deepCalls.find((call) => String(call.url).includes('api.telegram.org'))
  assert(telegram?.body?.text?.includes('HOT LEAD') && telegram.body.text.includes('deep audit completed'), 'telegram should highlight a completed deep audit as a hot lead')
  const notify = deepCalls.find((call) => String(call.url).includes('emailjs.com'))
  assert(String(notify?.body?.template_params?.title || '').includes('HOT LEAD'), 'email notification should highlight a completed deep audit as a hot lead')
  assert(String(deepLead.body.pdfBase64 || '').length > 100, 'deep audit should regenerate the PDF')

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
  assert(withSite.website === 'https://northwind-dental.example/', 'report should keep the entered website')
  assert(summarizeReport(withSite).includes('https://northwind-dental.example/'), 'summary should include the entered website')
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
