import fs from 'node:fs'
import { PLAYBOOKS } from '../src/audit/catalog.js'
import { buildReport } from '../src/lib/audit.js'
import { buildReportPdf } from '../api/_pdf.js'
import { analyzeHtml, buildSiteCheckResult } from '../api/_sitecheck.js'

const outDir = '/opt/cursor/artifacts'
fs.mkdirSync(outDir, { recursive: true })

function scores(playbook, pattern) {
  return Object.fromEntries(
    playbook.questions.map((question, index) => {
      const score = pattern[index % pattern.length]
      return [question.id, question.options.find((option) => option.score === score).id]
    }),
  )
}

const homepage = fs.readFileSync(new URL('./fixtures/northwind-homepage.html', import.meta.url), 'utf8')
const contact = fs.readFileSync(new URL('./fixtures/northwind-contact.html', import.meta.url), 'utf8')
const siteCheck = buildSiteCheckResult({
  url: 'https://northwind.example/',
  finalUrl: 'https://northwind.example/',
  analysis: analyzeHtml(homepage, { url: 'https://northwind.example/', extraHtml: contact, elapsedMs: 420 }),
  checkedOn: new Date('2026-12-29T00:00:00Z'),
  contactChecked: true,
})

const samples = [
  {
    file: 'business-audit-dental-clinic.pdf',
    lead: { name: 'Alex Rivera', company: 'Northwind Dental' },
    answers: {
      path: 'business',
      industry: 'dental',
      website: 'https://northwind.example/',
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
      scores: scores(PLAYBOOKS.dental, [0, 1, 1, 0]),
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
      scores: scores(PLAYBOOKS.agency, [1, 0, 2, 1]),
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
      scores: scores(PLAYBOOKS['home-services'], [0, 1, 0, 2]),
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
      scores: scores(PLAYBOOKS.personal, [0, 1, 1, 2]),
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
