import fs from 'node:fs'
import { buildReport } from '../src/lib/audit.js'
import { buildReportPdf, pdfFilename } from '../api/_pdf.js'

const outDir = '/opt/cursor/artifacts'
fs.mkdirSync(outDir, { recursive: true })

const businessAnswers = {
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
