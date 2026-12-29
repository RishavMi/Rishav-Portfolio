import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'

const PAGE = { width: 595.28, height: 841.89 }
const MARGIN = 48
const NAVY = rgb(0.078, 0.125, 0.173)
const INK = rgb(0.09, 0.125, 0.169)
const MUTED = rgb(0.36, 0.4, 0.44)
const ACCENT = rgb(0.047, 0.42, 0.302)
const LINE = rgb(0.867, 0.839, 0.784)
const PAPER = rgb(0.953, 0.941, 0.910)

function wrapText(text, font, size, maxWidth) {
  const words = String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
  const lines = []
  let current = ''
  for (const word of words) {
    const next = current ? `${current} ${word}` : word
    if (font.widthOfTextAtSize(next, size) <= maxWidth) {
      current = next
    } else {
      if (current) lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  return lines.length ? lines : ['']
}

function createWriter(doc, fonts) {
  let page = doc.addPage([PAGE.width, PAGE.height])
  let y = PAGE.height - MARGIN
  const maxWidth = PAGE.width - MARGIN * 2

  function ensure(space) {
    if (y - space < MARGIN + 28) {
      page = doc.addPage([PAGE.width, PAGE.height])
      y = PAGE.height - MARGIN
      drawHeader()
    }
  }

  function drawHeader() {
    page.drawRectangle({ x: 0, y: PAGE.height - 28, width: PAGE.width, height: 28, color: NAVY })
    page.drawText('Rishav Mishra  ·  rishavmishra.com', {
      x: MARGIN,
      y: PAGE.height - 18,
      size: 9,
      font: fonts.regular,
      color: rgb(0.96, 0.94, 0.9),
    })
    y = PAGE.height - 48
  }

  function drawFooter(pageNumber, total) {
    page.drawLine({
      start: { x: MARGIN, y: 32 },
      end: { x: PAGE.width - MARGIN, y: 32 },
      thickness: 0.6,
      color: LINE,
    })
    page.drawText(`Page ${pageNumber} of ${total}`, {
      x: MARGIN,
      y: 20,
      size: 8,
      font: fonts.regular,
      color: MUTED,
    })
    page.drawText('Prepared from the visitor’s own answers', {
      x: PAGE.width - MARGIN - 168,
      y: 20,
      size: 8,
      font: fonts.regular,
      color: MUTED,
    })
  }

  drawHeader()

  return {
    get page() {
      return page
    },
    heading(text, size = 18) {
      ensure(size + 16)
      page.drawText(text, { x: MARGIN, y: y - size, size, font: fonts.bold, color: NAVY })
      y -= size + 12
    },
    label(text) {
      ensure(16)
      page.drawText(String(text).toUpperCase(), { x: MARGIN, y: y - 10, size: 9, font: fonts.bold, color: ACCENT })
      y -= 18
    },
    paragraph(text, options = {}) {
      const size = options.size || 10.5
      const color = options.color || INK
      const font = options.bold ? fonts.bold : fonts.regular
      const lines = wrapText(text, font, size, options.width || maxWidth)
      for (const line of lines) {
        ensure(size + 4)
        page.drawText(line, { x: options.x || MARGIN, y: y - size, size, font, color })
        y -= size + 4
      }
      y -= options.after ?? 6
    },
    bullets(items) {
      for (const item of items || []) {
        const lines = wrapText(item, fonts.regular, 10.5, maxWidth - 14)
        ensure(lines.length * 14 + 4)
        page.drawText('•', { x: MARGIN, y: y - 10.5, size: 10.5, font: fonts.bold, color: ACCENT })
        for (const line of lines) {
          page.drawText(line, { x: MARGIN + 12, y: y - 10.5, size: 10.5, font: fonts.regular, color: INK })
          y -= 14
        }
        y -= 2
      }
      y -= 6
    },
    bar(label, score) {
      ensure(28)
      page.drawText(`${label}  ${score}/100`, { x: MARGIN, y: y - 10, size: 10, font: fonts.bold, color: INK })
      y -= 16
      page.drawRectangle({ x: MARGIN, y: y - 8, width: maxWidth, height: 8, color: PAPER })
      page.drawRectangle({
        x: MARGIN,
        y: y - 8,
        width: Math.max(4, (maxWidth * score) / 100),
        height: 8,
        color: ACCENT,
      })
      y -= 18
    },
    spacer(amount = 8) {
      y -= amount
    },
    pageBreak() {
      page = doc.addPage([PAGE.width, PAGE.height])
      y = PAGE.height - MARGIN
      drawHeader()
    },
    finish() {
      const pages = doc.getPages()
      pages.forEach((item, index) => {
        page = item
        drawFooter(index + 1, pages.length)
      })
    },
  }
}

export async function buildReportPdf({ report, lead = {}, preparedOn = new Date() }) {
  const doc = await PDFDocument.create()
  const fonts = {
    regular: await doc.embedFont(StandardFonts.TimesRoman),
    bold: await doc.embedFont(StandardFonts.TimesRomanBold),
    sans: await doc.embedFont(StandardFonts.Helvetica),
  }
  const writer = createWriter(doc, fonts)
  const dateLabel = preparedOn.toISOString().slice(0, 10)
  const visitor = lead.name || 'Visitor'
  const business = report.company || lead.company || ''

  writer.label('Consultant report')
  writer.heading(report.title, 22)
  writer.paragraph(`Prepared for ${visitor}${business ? ` · ${business}` : ''}`)
  writer.paragraph(`Date: ${dateLabel}`)
  writer.paragraph('Prepared by Rishav Mishra, rishavmishra.com')
  writer.paragraph('Every score and money figure in this report comes from the answers given in the audit. Nothing here is an industry benchmark or a promised result.')
  writer.paragraph(`This ${report.path === 'business' ? 'business' : 'personal'} report is written so you can read it on screen, print it, or save it as a PDF and share it with someone who helps run the work.`)
  writer.pageBreak()

  writer.heading('Executive summary', 16)
  writer.bullets(report.executiveSummary)

  writer.heading(`${report.scoreLabel}: ${report.overall} / 100`, 16)
  writer.paragraph(report.overallMeaning)
  for (const area of report.areas) {
    writer.bar(area.title, area.score)
    writer.paragraph(area.finding || area.meaning, { size: 10, color: MUTED })
  }

  writer.heading('SWOT analysis', 16)
  writer.paragraph(report.swot.note, { size: 10, color: MUTED })
  writer.label('Strengths')
  writer.bullets(report.swot.strengths)
  writer.label('Weaknesses')
  writer.bullets(report.swot.weaknesses)
  writer.label('Opportunities')
  writer.bullets(report.swot.opportunities)
  writer.label('Threats')
  writer.bullets(report.swot.threats)

  writer.heading('Findings by area', 16)
  for (const area of report.areas) {
    writer.paragraph(`${area.title} (${area.score}/100)`, { bold: true })
    writer.paragraph(area.finding || area.meaning)
  }

  writer.heading(report.path === 'business' ? 'Where time and leads are likely slipping' : 'Where the day is likely leaking time', 16)
  writer.bullets(report.slips)

  writer.heading(report.path === 'business' ? 'Recommended workflows' : 'Recommended setups', 16)
  for (const item of report.workflows) {
    writer.paragraph(`${item.rank}. ${item.title}${item.tag ? ` [${item.tag}]` : ''}`, { bold: true })
    if (item.why) writer.paragraph(item.why, { size: 10, color: MUTED })
    if (item.trigger) writer.paragraph(`Trigger: ${item.trigger}`)
    writer.paragraph(`Steps: ${item.steps.join(' ')}`)
    writer.paragraph(`Result: ${item.result}`)
  }

  if (report.stack) {
    writer.heading('Recommended personal AI stack', 16)
    writer.bullets(report.stack.map((item) => `${item.name}: ${item.why}`))
  }

  if (report.cost) {
    writer.heading('Cost of doing nothing', 16)
    writer.paragraph(report.cost.note)
    writer.paragraph(`Weekly estimate: ${report.cost.weeklyLabel}`)
    writer.paragraph(`Monthly estimate: ${report.cost.monthlyLabel}`)
    writer.paragraph(`Yearly estimate: ${report.cost.yearlyLabel}`)
  } else if (report.path === 'personal') {
    writer.heading('Time from your own numbers', 16)
    writer.paragraph(report.timeNote)
  }

  writer.heading(report.path === 'business' ? 'Phased roadmap' : 'Two-week setup plan', 16)
  for (const phase of report.roadmap) {
    writer.paragraph(phase.phase, { bold: true })
    writer.bullets(phase.items)
  }

  writer.heading('How we would do this together', 16)
  writer.bullets(report.process.map((item) => `${item.title}: ${item.copy}`))
  writer.paragraph(`Related case study: ${report.caseStudy.title}. ${report.caseStudy.problem}`)

  writer.heading('Answers used in this report', 16)
  writer.paragraph('These are the answers this report was built from.', { size: 10, color: MUTED })
  writer.bullets((report.answers || []).map((item) => `${item.prompt}: ${item.label}`))

  writer.heading('Next step', 16)
  writer.paragraph('Book a 30-minute call to walk through this plan:')
  writer.paragraph('https://calendly.com/rishavmishra1/discovery-call-with-rishav')
  writer.paragraph('Email: rishavmishra1@gmail.com')
  writer.paragraph('If this PDF arrived by email, reply to that message and it will reach Rishav.')

  writer.finish()
  const bytes = await doc.save()
  return Buffer.from(bytes)
}

export function pdfFilename(report, lead = {}) {
  const who = String(lead.company || report.company || lead.name || 'visitor')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)
  return `${report.path}-audit-${who || 'report'}.pdf`
}
