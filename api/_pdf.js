import { readFileSync } from 'node:fs'
import { PDFDocument, PDFName, PDFString, rgb } from 'pdf-lib'
import fontkit from '@pdf-lib/fontkit'

const PAGE = { width: 595.28, height: 841.89 }
const MARGIN = 40
const NAVY = rgb(0.078, 0.125, 0.173)
const INK = rgb(0.09, 0.125, 0.169)
const MUTED = rgb(0.36, 0.4, 0.44)
const ACCENT = rgb(0.047, 0.42, 0.302)
const ACCENT_SOFT = rgb(0.898, 0.941, 0.918)
const LINE = rgb(0.867, 0.839, 0.784)
const PAPER = rgb(0.953, 0.941, 0.910)
const WHITE = rgb(1, 1, 1)
const RED = rgb(0.71, 0.22, 0.2)
const AMBER = rgb(0.72, 0.48, 0.16)
const GREEN = rgb(0.047, 0.42, 0.302)
const CARD = {
  strength: { bg: rgb(0.9, 0.95, 0.92), fg: GREEN },
  weakness: { bg: rgb(0.98, 0.94, 0.88), fg: AMBER },
  opportunity: { bg: rgb(0.9, 0.94, 0.97), fg: rgb(0.15, 0.32, 0.48) },
  threat: { bg: rgb(0.98, 0.91, 0.9), fg: RED },
}
const CALENDLY = 'https://calendly.com/rishavmishra1/discovery-call-with-rishav'

function fontBytes(name) {
  return readFileSync(new URL(`./fonts/${name}`, import.meta.url))
}

function wrapText(text, font, size, maxWidth) {
  const words = String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
  const lines = []
  let current = ''
  for (const word of words) {
    const next = current ? `${current} ${word}` : word
    if (font.widthOfTextAtSize(next, size) <= maxWidth) current = next
    else {
      if (current) lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  return lines.length ? lines : ['']
}

function scoreColor(score) {
  if (score < 40) return RED
  if (score < 70) return AMBER
  return GREEN
}

function addLink(page, rect, url) {
  const annot = page.doc.context.register(
    page.doc.context.obj({
      Type: 'Annot',
      Subtype: 'Link',
      Rect: rect,
      Border: [0, 0, 0],
      A: { Type: 'Action', S: 'URI', URI: PDFString.of(url) },
    }),
  )
  const existing = page.node.lookup(PDFName.of('Annots'))
  if (existing) existing.push(annot)
  else page.node.set(PDFName.of('Annots'), page.doc.context.obj([annot]))
}

function createUi(doc, fonts) {
  let page = null
  let y = 0
  const contentWidth = PAGE.width - MARGIN * 2

  function newPage() {
    page = doc.addPage([PAGE.width, PAGE.height])
    page.drawRectangle({ x: 0, y: 0, width: PAGE.width, height: PAGE.height, color: WHITE })
    y = PAGE.height - MARGIN
  }

  function text(value, x, baseline, size, font, color) {
    page.drawText(String(value), { x, y: baseline, size, font, color })
  }

  function paragraph(value, { size = 10, font = fonts.regular, color = INK, width = contentWidth, x = MARGIN, after = 6 } = {}) {
    const lines = wrapText(value, font, size, width)
    for (const line of lines) {
      text(line, x, y - size, size, font, color)
      y -= size + 3
    }
    y -= after
  }

  return {
    get page() {
      return page
    },
    newPage,
    text,
    paragraph,
    get y() {
      return y
    },
    set y(value) {
      y = value
    },
    contentWidth,
  }
}

function websiteHref(value) {
  const raw = String(value || '').trim()
  if (!raw) return ''
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
}

function websiteDomain(value) {
  const href = websiteHref(value)
  if (!href) return ''
  try {
    return new URL(href).hostname.replace(/^www\./i, '')
  } catch {
    return String(value || '').trim()
  }
}

function clientDetails(report, lead = {}) {
  const name = String(lead.name || '').trim()
  const company = String(lead.company || report.company || '').trim()
  const website = String(lead.website || report.website || '').trim()
  return {
    name,
    company,
    website,
    href: websiteHref(website),
    domain: websiteDomain(website),
    preparedFor: company ? `Prepared for ${name} · ${company}` : `Prepared for ${name}`,
    websiteLabel: website ? websiteDomain(website) || website : 'Website: not provided',
  }
}

function drawHeader(ui, fonts, { report, lead, dateLabel }) {
  const details = clientDetails(report, lead)
  ui.page.drawRectangle({ x: 0, y: PAGE.height - 86, width: PAGE.width, height: 86, color: NAVY })
  ui.page.drawRectangle({ x: 0, y: PAGE.height - 92, width: PAGE.width, height: 6, color: ACCENT })
  ui.text(report.path === 'business' ? 'BUSINESS AUTOMATION AUDIT' : 'PERSONAL AI PRODUCTIVITY AUDIT', MARGIN, PAGE.height - 24, 9, fonts.medium, rgb(0.72, 0.86, 0.78))
  const prepared = details.preparedFor
  const preparedSize = fonts.semibold.widthOfTextAtSize(prepared, 12) > ui.contentWidth - 110 ? 10 : 12
  ui.text(prepared, MARGIN, PAGE.height - 46, preparedSize, fonts.semibold, WHITE)
  ui.text(details.websiteLabel, MARGIN, PAGE.height - 66, 9, fonts.regular, rgb(0.82, 0.86, 0.84))
  ui.text(dateLabel, MARGIN, PAGE.height - 80, 8, fonts.regular, rgb(0.72, 0.78, 0.76))
  ui.text('rishavmishra.com', PAGE.width - MARGIN - 92, PAGE.height - 46, 10, fonts.medium, WHITE)
  ui.y = PAGE.height - 112
}

function drawPreparedFor(ui, fonts, { report, lead, dateLabel }) {
  const details = clientDetails(report, lead)
  const rows = [
    ['Name', details.name || 'not provided'],
    ['Business name', details.company || 'not provided'],
    ['Website', details.website || 'not provided'],
    ['Industry', report.industryTitle || (report.path === 'personal' ? 'Personal AI productivity' : 'not provided')],
    ['Date', dateLabel],
  ]
  const boxH = 28 + rows.length * 16
  ui.page.drawRectangle({ x: MARGIN, y: ui.y - boxH, width: ui.contentWidth, height: boxH, color: PAPER })
  ui.text('Prepared for', MARGIN + 12, ui.y - 18, 11, fonts.semibold, NAVY)
  rows.forEach((row, index) => {
    const y = ui.y - 36 - index * 16
    ui.text(row[0], MARGIN + 12, y, 9, fonts.medium, MUTED)
    const valueX = MARGIN + 108
    ui.text(row[1], valueX, y, 9, fonts.semibold, row[0] === 'Website' && details.href ? ACCENT : INK)
    if (row[0] === 'Website' && details.href) {
      const width = fonts.semibold.widthOfTextAtSize(row[1], 9)
      addLink(ui.page, [valueX, y - 2, valueX + width, y + 10], details.href)
    }
  })
  ui.y -= boxH + 14
}

function drawScore(ui, fonts, report) {
  const boxH = 72
  ui.page.drawRectangle({ x: MARGIN, y: ui.y - boxH, width: ui.contentWidth, height: boxH, color: ACCENT_SOFT })
  ui.text(String(report.overall), MARGIN + 16, ui.y - 42, 28, fonts.bold, scoreColor(report.overall))
  ui.text('/ 100', MARGIN + 62, ui.y - 38, 11, fonts.medium, MUTED)
  ui.text(report.scoreLabel, MARGIN + 110, ui.y - 28, 12, fonts.semibold, NAVY)
  const meaning = wrapText(report.overallMeaning, fonts.regular, 9, ui.contentWidth - 130).slice(0, 2)
  meaning.forEach((line, index) => {
    ui.text(line, MARGIN + 110, ui.y - 44 - index * 12, 9, fonts.regular, MUTED)
  })
  ui.y -= boxH + 16
}

function drawHeatmap(ui, fonts, report) {
  ui.text(report.path === 'personal' ? 'Seven areas of your week' : 'Seven areas of the business', MARGIN, ui.y - 14, 13, fonts.semibold, NAVY)
  ui.y -= 22
  for (const area of report.areas || []) {
    const labelW = 188
    const barW = ui.contentWidth - labelW - 36
    ui.text(area.title, MARGIN, ui.y - 10, 8.5, fonts.medium, INK)
    const barX = MARGIN + labelW
    ui.page.drawRectangle({ x: barX, y: ui.y - 12, width: barW, height: 8, color: PAPER })
    ui.page.drawRectangle({
      x: barX,
      y: ui.y - 12,
      width: Math.max(3, (barW * area.score) / 100),
      height: 8,
      color: scoreColor(area.score),
    })
    ui.text(String(area.score), barX + barW + 6, ui.y - 11, 8.5, fonts.semibold, scoreColor(area.score))
    if (area.note) ui.text(area.note, MARGIN, ui.y - 21, 7.5, fonts.regular, MUTED)
    ui.y -= area.note ? 26 : 16
  }
  ui.y -= 8
}

function drawFindings(ui, fonts, report) {
  ui.text('Three leaks to fix first', MARGIN, ui.y - 14, 13, fonts.semibold, NAVY)
  ui.y -= 24
  const findings = (report.keyFindings || report.slips || []).slice(0, 3)
  findings.forEach((item, index) => {
    const lines = wrapText(item, fonts.regular, 10, ui.contentWidth - 36)
    const h = 16 + lines.length * 13
    ui.page.drawRectangle({ x: MARGIN, y: ui.y - h, width: ui.contentWidth, height: h, color: index === 0 ? PAPER : WHITE })
    ui.page.drawRectangle({ x: MARGIN, y: ui.y - h, width: 4, height: h, color: ACCENT })
    ui.text(String(index + 1), MARGIN + 12, ui.y - 16, 11, fonts.bold, ACCENT)
    lines.forEach((line, lineIndex) => {
      ui.text(line, MARGIN + 28, ui.y - 16 - lineIndex * 13, 10, fonts.regular, INK)
    })
    ui.y -= h + 8
  })
}

function drawCost(ui, fonts, report) {
  if (!report.cost) {
    if (report.path === 'personal') {
      ui.paragraph(report.timeNote, { size: 10, color: MUTED, after: 8 })
    }
    return
  }
  ui.text('Cost of doing nothing', MARGIN, ui.y - 14, 13, fonts.semibold, NAVY)
  ui.y -= 22
  const boxW = (ui.contentWidth - 16) / 3
  ;[
    ['Weekly', report.cost.weeklyLabel],
    ['Monthly', report.cost.monthlyLabel],
    ['Yearly', report.cost.yearlyLabel],
  ].forEach((item, index) => {
    const x = MARGIN + index * (boxW + 8)
    ui.page.drawRectangle({ x, y: ui.y - 48, width: boxW, height: 48, color: PAPER })
    ui.text(item[0], x + 10, ui.y - 16, 8, fonts.medium, MUTED)
    ui.text(item[1], x + 10, ui.y - 36, 12, fonts.semibold, NAVY)
  })
  ui.y -= 58
  ui.paragraph(report.cost.note, { size: 8, color: MUTED, after: 4 })
}

function drawSwot(ui, fonts, report) {
  ui.text('SWOT', MARGIN, ui.y - 14, 13, fonts.semibold, NAVY)
  ui.y -= 20
  ui.paragraph(report.swot.note, { size: 8, color: MUTED, after: 8 })
  const cells = [
    ['Strengths', report.swot.strengths.slice(0, 3), CARD.strength],
    ['Weaknesses', report.swot.weaknesses.slice(0, 3), CARD.weakness],
    ['Opportunities', report.swot.opportunities.slice(0, 3), CARD.opportunity],
    ['Threats', report.swot.threats.slice(0, 3), CARD.threat],
  ]
  const gap = 8
  const cellW = (ui.contentWidth - gap) / 2
  const wrapped = cells.map((cell) =>
    cell[1].map((item) => wrapText(item, fonts.regular, 8, cellW - 18).slice(0, 3)),
  )
  const cellHeights = wrapped.map((items) => 28 + items.reduce((sum, lines) => sum + lines.length * 10 + 4, 0))
  const rowH = [Math.max(cellHeights[0], cellHeights[1]), Math.max(cellHeights[2], cellHeights[3])]
  cells.forEach((cell, index) => {
    const col = index % 2
    const row = Math.floor(index / 2)
    const x = MARGIN + col * (cellW + gap)
    const thisH = rowH[row]
    const y = ui.y - thisH - (row === 0 ? 0 : rowH[0] + gap)
    ui.page.drawRectangle({ x, y, width: cellW, height: thisH, color: cell[2].bg })
    ui.text(cell[0], x + 8, y + thisH - 16, 10, fonts.semibold, cell[2].fg)
    let textY = y + thisH - 32
    for (const lines of wrapped[index]) {
      lines.forEach((line, lineIndex) => {
        ui.page.drawText(lineIndex === 0 ? `• ${line}` : line, {
          x: x + (lineIndex === 0 ? 8 : 16),
          y: textY,
          size: 8,
          font: fonts.regular,
          color: INK,
        })
        textY -= 10
      })
      textY -= 4
    }
  })
  ui.y -= rowH[0] + rowH[1] + gap + 14
}

function drawAutomations(ui, fonts, report) {
  ui.text(report.path === 'business' ? 'Top 3 automations' : 'Three setups', MARGIN, ui.y - 14, 13, fonts.semibold, NAVY)
  ui.y -= 22
  for (const item of report.workflows) {
    const benefit = `${item.oneLiner || item.trigger || ''} ${item.benefit || item.result || ''} ${item.howBuilt || ''}`.trim()
    const lines = wrapText(benefit, fonts.regular, 9, ui.contentWidth - 20).slice(0, 3)
    const h = 34 + lines.length * 12
    ui.page.drawRectangle({ x: MARGIN, y: ui.y - h, width: ui.contentWidth, height: h, color: PAPER })
    ui.text(`${item.rank}. ${item.title}`, MARGIN + 10, ui.y - 16, 10, fonts.semibold, NAVY)
    if (item.tag) {
      const tagW = fonts.medium.widthOfTextAtSize(item.tag, 8) + 10
      ui.page.drawRectangle({
        x: PAGE.width - MARGIN - tagW - 8,
        y: ui.y - 20,
        width: tagW,
        height: 14,
        color: item.tag === 'Quick win' ? ACCENT : NAVY,
      })
      ui.text(item.tag, PAGE.width - MARGIN - tagW - 3, ui.y - 16, 8, fonts.medium, WHITE)
    }
    lines.forEach((line, index) => {
      ui.text(line, MARGIN + 10, ui.y - 32 - index * 12, 9, fonts.regular, MUTED)
    })
    ui.y -= h + 8
  }
}

function drawWebsiteCheck(ui, fonts, report) {
  const site = report.siteCheck
  if (!site || site.skipped) {
    ui.text('Your website check', MARGIN, ui.y - 14, 13, fonts.semibold, NAVY)
    ui.y -= 20
    ui.paragraph('No website was provided, so this page uses your answers only.', { size: 9, color: MUTED, after: 8 })
    return
  }
  ui.text('Your website check', MARGIN, ui.y - 14, 13, fonts.semibold, NAVY)
  ui.y -= 20
  ui.paragraph(site.note || site.summary, { size: 8.5, color: MUTED, after: 6 })
  if (!site.ok) return
  for (const issue of (site.topIssues || []).slice(0, 3)) {
    ui.paragraph(issue.text, { size: 8.5, after: 3 })
  }
  const checks = (site.checks || []).filter((item) => item.id !== 'ecommerce' || item.passed)
  const colW = ui.contentWidth / 2
  checks.forEach((item, index) => {
    const col = index % 2
    if (col === 0 && index > 0) ui.y -= 14
    const x = MARGIN + col * colW
    ui.text(item.passed ? '✓' : '✗', x, ui.y - 10, 10, fonts.bold, item.passed ? GREEN : RED)
    ui.text(item.label, x + 14, ui.y - 10, 8.5, fonts.regular, INK)
    if (col === 1 || index === checks.length - 1) ui.y -= 14
  })
  ui.y -= 8
  const missing = (site.checks || []).filter((item) => !item.passed && item.suggestion).slice(0, 2)
  for (const item of missing) {
    ui.paragraph(`${item.label}: ${item.suggestion}`, { size: 8.5, color: MUTED, after: 3 })
  }
  if (report.websitePriorities?.length) {
    ui.paragraph(`For this industry, also make these easy to find: ${report.websitePriorities.slice(0, 3).join(' ')}`, {
      size: 8,
      color: MUTED,
      after: 4,
    })
  }
}

function drawPlanAndCta(ui, fonts, report) {
  ui.text('30-day plan', MARGIN, ui.y - 14, 13, fonts.semibold, NAVY)
  ui.y -= 22
  for (const [index, item] of (report.plan30 || []).entries()) {
    ui.paragraph(`${index + 1}. ${item}`, { size: 10, after: 4 })
  }
  ui.y -= 6
  const boxH = 118
  ui.page.drawRectangle({ x: MARGIN, y: ui.y - boxH, width: ui.contentWidth, height: boxH, color: NAVY })
  ui.text('Book a free 30-minute Automation Roadmap Call', MARGIN + 16, ui.y - 24, 12, fonts.semibold, WHITE)
  ui.text('with Rishav. You leave with a clear first step.', MARGIN + 16, ui.y - 42, 9, fonts.regular, rgb(0.9, 0.93, 0.91))
  const linkLabel = 'Open the Calendly booking page'
  ui.text(linkLabel, MARGIN + 16, ui.y - 68, 11, fonts.semibold, rgb(0.72, 0.86, 0.78))
  addLink(ui.page, [MARGIN + 16, ui.y - 72, MARGIN + 16 + fonts.semibold.widthOfTextAtSize(linkLabel, 11), ui.y - 56], CALENDLY)
  ui.text(CALENDLY, MARGIN + 16, ui.y - 84, 8, fonts.regular, rgb(0.82, 0.86, 0.84))
  ui.text('Email: rishavmishra1@gmail.com', MARGIN + 16, ui.y - 102, 10, fonts.medium, WHITE)
  ui.y -= boxH + 8
}

function drawFooter(doc, fonts) {
  const pages = doc.getPages()
  pages.forEach((page, index) => {
    page.drawLine({
      start: { x: MARGIN, y: 24 },
      end: { x: PAGE.width - MARGIN, y: 24 },
      thickness: 0.6,
      color: LINE,
    })
    page.drawText(`Page ${index + 1} of ${pages.length}`, {
      x: MARGIN,
      y: 12,
      size: 8,
      font: fonts.regular,
      color: MUTED,
    })
    page.drawText('From your answers', {
      x: PAGE.width - MARGIN - 78,
      y: 12,
      size: 8,
      font: fonts.regular,
      color: MUTED,
    })
  })
}

export async function buildReportPdf({ report, lead = {}, preparedOn = new Date() }) {
  const doc = await PDFDocument.create()
  doc.registerFontkit(fontkit)
  const fonts = {
    regular: await doc.embedFont(fontBytes('Inter-Regular.ttf'), { subset: true }),
    medium: await doc.embedFont(fontBytes('Inter-Medium.ttf'), { subset: true }),
    semibold: await doc.embedFont(fontBytes('Inter-SemiBold.ttf'), { subset: true }),
    bold: await doc.embedFont(fontBytes('Inter-Bold.ttf'), { subset: true }),
  }
  const ui = createUi(doc, fonts)
  const dateLabel = preparedOn.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  const business = report.path === 'business'

  ui.newPage()
  drawHeader(ui, fonts, { report, lead, dateLabel })
  drawPreparedFor(ui, fonts, { report, lead, dateLabel })
  drawScore(ui, fonts, report)
  drawHeatmap(ui, fonts, report)
  drawFindings(ui, fonts, report)
  drawCost(ui, fonts, report)

  ui.newPage()
  drawHeader(ui, fonts, { report, lead, dateLabel })
  drawSwot(ui, fonts, report)
  drawAutomations(ui, fonts, report)
  if (!business) drawPlanAndCta(ui, fonts, report)

  if (business) {
    ui.newPage()
    drawHeader(ui, fonts, { report, lead, dateLabel })
    drawWebsiteCheck(ui, fonts, report)
    drawPlanAndCta(ui, fonts, report)
  }

  drawFooter(doc, fonts)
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
