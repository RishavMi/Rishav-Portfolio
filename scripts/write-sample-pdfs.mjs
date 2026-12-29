import fs from 'node:fs'
import { PLAYBOOKS } from '../src/audit/catalog.js'
import { buildReport } from '../src/lib/audit.js'
import { buildReportPdf } from '../api/_pdf.js'
import { analyzeHtml, buildSiteCheckResult, detectSiteIssues } from '../api/_sitecheck.js'

const outDir = '/opt/cursor/artifacts'
fs.mkdirSync(outDir, { recursive: true })

function scores(playbook, pattern) {
  return Object.fromEntries(
    playbook.questions.map((question, index) => {
      const score = pattern[index]
      return [question.id, question.options.find((option) => option.score === score).id]
    }),
  )
}

const readFixture = (name) => fs.readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8')
const checkedOn = new Date('2026-12-29T00:00:00Z')
const fixturePages = [
  { role: 'homepage', url: 'https://northwind-dental.example/', status: 200, html: readFixture('dental-home.html'), elapsedMs: 480 },
  { role: 'contact', url: 'https://northwind-dental.example/contact', status: 200, html: readFixture('dental-contact.html'), elapsedMs: 220 },
  { role: 'about', url: 'https://northwind-dental.example/about', status: 200, html: readFixture('dental-about.html'), elapsedMs: 180 },
  { role: 'pricing', url: 'https://northwind-dental.example/services', status: 200, html: readFixture('dental-services.html'), elapsedMs: 190 },
  { role: 'listing', url: 'https://northwind-dental.example/work', status: 200, html: readFixture('dental-work.html'), elapsedMs: 170 },
  { role: 'booking', url: 'https://northwind-dental.example/book', status: 404, html: '', elapsedMs: 90 },
]
const siteCheck = buildSiteCheckResult({
  url: 'https://northwind-dental.example/',
  finalUrl: 'https://northwind-dental.example/',
  analysis: analyzeHtml(fixturePages[0].html, {
    url: fixturePages[0].url,
    extraHtml: fixturePages.map((page) => page.html).join('\n'),
    elapsedMs: 480,
  }),
  checkedOn,
  contactChecked: true,
  pagesChecked: ['homepage', '/contact', '/about', '/services', '/work', '/book'],
  issues: detectSiteIssues(fixturePages, { industry: 'dental', checkedOn }),
})

const samples = [
  {
    file: 'business-audit-dental-clinic.pdf',
    lead: { name: 'Alex Rivera', company: 'Northwind Dental' },
    answers: {
      path: 'business',
      industry: 'dental',
      website: 'https://northwind-dental.example/',
      websiteSkip: false,
      siteCheck,
      teamSize: 'small',
      customers: '31to100',
      customerValue: '180',
      currency: 'USD',
      tools: ['google', 'whatsapp', 'industry'],
      hours: '10to20',
      hourlyValue: '35',
      goal: 'enquiries',
      scores: scores(PLAYBOOKS.dental, [1, 2, 0, 1, 2, 0, 3, 2, 1, 2, 0, 1, 2, 3]),
      company: 'Northwind Dental',
    },
  },
  {
    file: 'business-audit-agency.pdf',
    lead: { name: 'Alex Rivera', company: 'Northwind Studio' },
    answers: {
      path: 'business',
      industry: 'agency',
      websiteSkip: true,
      teamSize: 'small',
      customers: '10to30',
      currency: 'USD',
      skipCustomerValue: true,
      tools: ['google', 'sheets', 'hubspot'],
      hours: '20to40',
      hourlyValue: '50',
      goal: 'time',
      scores: scores(PLAYBOOKS.agency, [2, 1, 0, 1, 3, 2, 1, 0, 2, 1, 0, 2, 3, 1]),
      company: 'Northwind Studio',
    },
  },
  {
    file: 'business-audit-home-services.pdf',
    lead: { name: 'Alex Rivera', company: 'Northwind Home Services' },
    answers: {
      path: 'business',
      industry: 'home-services',
      websiteSkip: true,
      teamSize: 'medium',
      customers: '101to300',
      customerValue: '220',
      currency: 'USD',
      tools: ['whatsapp', 'sheets', 'payments'],
      hours: '5to10',
      skipHourlyValue: true,
      goal: 'convert',
      scores: scores(PLAYBOOKS['home-services'], [0, 1, 1, 0, 2, 1, 3, 2, 1, 2, 0, 1, 2, 3]),
      company: 'Northwind Home Services',
    },
  },
  {
    file: 'personal-audit-alex-rivera.pdf',
    lead: { name: 'Alex Rivera' },
    answers: {
      path: 'personal',
      role: 'freelancer',
      ecosystem: ['google', 'notes'],
      hours: '6to12',
      goal: 'inbox',
      scores: scores(PLAYBOOKS.personal, [0, 1, 2, 1, 3, 2, 1, 0, 2, 1, 0, 2, 1, 3]),
    },
  },
]

for (const sample of samples) {
  const report = buildReport(sample.answers)
  const pdf = await buildReportPdf({
    report,
    lead: sample.lead,
    preparedOn: new Date('2026-12-29T00:00:00Z'),
  })
  const path = `${outDir}/${sample.file}`
  fs.writeFileSync(path, pdf)
  console.log(path, pdf.length, report.overall, report.workflows.map((item) => item.area).join(','))
}
