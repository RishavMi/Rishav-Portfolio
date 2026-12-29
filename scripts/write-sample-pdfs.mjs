import fs from 'node:fs'
import { buildReport } from '../src/lib/audit.js'
import { buildReportPdf, pdfFilename } from '../api/_pdf.js'
import { analyzeHtml, buildSiteCheckResult } from '../api/_sitecheck.js'

const outDir = '/opt/cursor/artifacts'
fs.mkdirSync(outDir, { recursive: true })

const homepage = fs.readFileSync(new URL('./fixtures/northwind-homepage.html', import.meta.url), 'utf8')
const contact = fs.readFileSync(new URL('./fixtures/northwind-contact.html', import.meta.url), 'utf8')
const analysis = analyzeHtml(homepage, {
  url: 'https://northwind.example/',
  extraHtml: contact,
  elapsedMs: 420,
})
const siteCheck = buildSiteCheckResult({
  url: 'https://northwind.example/',
  finalUrl: 'https://northwind.example/',
  analysis,
  checkedOn: new Date('2026-12-29T00:00:00Z'),
  contactChecked: true,
})

const businessAnswers = {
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
}

const personalAnswers = {
  path: 'personal',
  role: 'independent',
  day: ['email', 'meetings', 'writing'],
  tools: ['email', 'calendar', 'docs'],
  aiTried: 'chat',
  comfort: 'medium',
  hours: '5to10',
  goal: 'time',
}

const business = buildReport(businessAnswers)
const personal = buildReport(personalAnswers)
const businessPdf = await buildReportPdf({
  report: business,
  lead: { name: 'Alex Rivera', company: 'Northwind Studio' },
  preparedOn: new Date('2026-12-29T00:00:00Z'),
})
const personalPdf = await buildReportPdf({
  report: personal,
  lead: { name: 'Alex Rivera' },
  preparedOn: new Date('2026-12-29T00:00:00Z'),
})

const businessPath = `${outDir}/${pdfFilename(business, { name: 'Alex Rivera', company: 'Northwind Studio' })}`
const personalPath = `${outDir}/${pdfFilename(personal, { name: 'Alex Rivera' })}`
fs.writeFileSync(businessPath, businessPdf)
fs.writeFileSync(personalPath, personalPdf)
console.log(businessPath, businessPdf.length)
console.log(personalPath, personalPdf.length)
