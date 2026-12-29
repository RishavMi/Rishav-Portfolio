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

function scoreTone(score) {
  if (score < 40) return 'Needs attention'
  if (score < 70) return 'Mixed'
  return 'Comparatively handled'
}

function drawRing(page, cx, cy, radius, score, fonts) {
  const start = -Math.PI / 2
  const sweep = (Math.max(0, Math.min(100, score)) / 100) * Math.PI * 2
  for (let i = 0; i < 72; i += 1) {
    const a1 = start + (Math.PI * 2 * i) / 72
    const a2 = start + (Math.PI * 2 * (i + 1)) / 72
    page.drawLine({
      start: { x: cx + Math.cos(a1) * radius, y: cy + Math.sin(a1) * radius },
      end: { x: cx + Math.cos(a2) * radius, y: cy + Math.sin(a2) * radius },
      thickness: 10,
      color: rgb(0.86, 0.83, 0.78),
    })
  }
  const steps = Math.max(2, Math.round(72 * (score / 100)))
  for (let i = 0; i < steps; i += 1) {
    const a1 = start + (sweep * i) / steps
    const a2 = start + (sweep * (i + 1)) / steps
    page.drawLine({
      start: { x: cx + Math.cos(a1) * radius, y: cy + Math.sin(a1) * radius },
      end: { x: cx + Math.cos(a2) * radius, y: cy + Math.sin(a2) * radius },
      thickness: 10,
      color: scoreColor(score),
    })
  }
  page.drawCircle({ x: cx, y: cy, size: radius - 8, color: WHITE })
  const label = String(score)
  const width = fonts.bold.widthOfTextAtSize(label, 28)
  page.drawText(label, { x: cx - width / 2, y: cy - 6, size: 28, font: fonts.bold, color: NAVY })
  const sub = '/ 100'
  const subW = fonts.regular.widthOfTextAtSize(sub, 10)
  page.drawText(sub, { x: cx - subW / 2, y: cy - 22, size: 10, font: fonts.regular, color: MUTED })
}

function addLink(page, rect, url) {
  const annot = page.doc.context.register(
    page.doc.context.obj({
      Type: 'Annot',
      Subtype: 'Link',
      Rect: rect,
      Border: [0, 0, 0],
      A: {
        Type: 'Action',
        S: 'URI',
        URI: PDFString.of(url),
      },
    }),
  )
  const existing = page.node.lookup(PDFName.of('Annots'))
  if (existing) existing.push(annot)
  else page.node.set(PDFName.of('Annots'), page.doc.context.obj([annot]))
}

function createDoc(fontsDoc) {
  const { doc, fonts } = fontsDoc
  let page = null
  let y = 0
  const contentWidth = PAGE.width - MARGIN * 2

  function newPage({ cover = false } = {}) {
    page = doc.addPage([PAGE.width, PAGE.height])
    page.drawRectangle({ x: 0, y: 0, width: PAGE.width, height: PAGE.height, color: WHITE })
    if (!cover) {
      page.drawRectangle({ x: 0, y: PAGE.height - 36, width: PAGE.width, height: 36, color: NAVY })
      page.drawText('Rishav Mishra  ·  rishavmishra.com', {
        x: MARGIN,
        y: PAGE.height - 23,
        size: 9,
        font: fonts.medium,
        color: rgb(0.96, 0.94, 0.9),
      })
      y = PAGE.height - 56
    } else {
      y = PAGE.height
    }
  }

  function ensure(space) {
    if (y - space < 52) newPage()
  }

  function text(value, x, baseline, size, font, color) {
    page.drawText(String(value), { x, y: baseline, size, font, color })
  }

  function heading(title) {
    ensure(28)
    text(title, MARGIN, y - 16, 16, fonts.semibold, NAVY)
    y -= 28
  }

  function paragraph(value, { size = 10, font = fonts.regular, color = INK, width = contentWidth, x = MARGIN, after = 8 } = {}) {
    const lines = wrapText(value, font, size, width)
    for (const line of lines) {
      ensure(size + 4)
      text(line, x, y - size, size, font, color)
      y -= size + 3
    }
    y -= after
  }

  function footerAll() {
    const pages = doc.getPages()
    pages.forEach((item, index) => {
      if (index === 0) return
      item.drawLine({
        start: { x: MARGIN, y: 28 },
        end: { x: PAGE.width - MARGIN, y: 28 },
        thickness: 0.6,
        color: LINE,
      })
      item.drawText(`Page ${index + 1} of ${pages.length}`, {
        x: MARGIN,
        y: 16,
        size: 8,
        font: fonts.regular,
        color: MUTED,
      })
      item.drawText('Based on your answers', {
        x: PAGE.width - MARGIN - 92,
        y: 16,
        size: 8,
        font: fonts.regular,
        color: MUTED,
      })
    })
  }

  return {
    get page() {
      return page
    },
    newPage,
    ensure,
    heading,
    paragraph,
    text,
    footerAll,
    get y() {
      return y
    },
    set y(value) {
      y = value
    },
    contentWidth,
  }
}

function drawCover(ui, fonts, { report, lead, dateLabel }) {
  ui.newPage({ cover: true })
  const page = ui.page
  page.drawRectangle({ x: 0, y: PAGE.height - 168, width: PAGE.width, height: 168, color: NAVY })
  page.drawRectangle({ x: 0, y: PAGE.height - 176, width: PAGE.width, height: 8, color: ACCENT })
  ui.text('FREE AI AUTOMATION AUDIT', MARGIN, PAGE.height - 48, 10, fonts.medium, rgb(0.72, 0.86, 0.78))
  const title = report.path === 'business' ? 'Business automation\naudit' : 'Personal AI\nproductivity audit'
  title.split('\n').forEach((line, index) => {
    ui.text(line, MARGIN, PAGE.height - 88 - index * 32, 26, fonts.bold, WHITE)
  })

  const visitor = lead.name || 'Visitor'
  const business = report.company || lead.company || ''
  ui.y = PAGE.height - 230
  ui.paragraph(visitor, { size: 14, font: fonts.semibold, after: 2 })
  if (business) ui.paragraph(business, { size: 12, font: fonts.medium, color: MUTED, after: 2 })
  ui.paragraph(dateLabel, { size: 11, color: MUTED, after: 18 })

  drawRing(page, PAGE.width / 2, 390, 62, report.overall, fonts)
  const scoreName = report.scoreLabel
  const scoreW = fonts.medium.widthOfTextAtSize(scoreName, 11)
  ui.text(scoreName, PAGE.width / 2 - scoreW / 2, 300, 11, fonts.medium, NAVY)
  const tone = scoreTone(report.overall)
  const toneW = fonts.regular.widthOfTextAtSize(tone, 10)
  ui.text(tone, PAGE.width / 2 - toneW / 2, 284, 10, fonts.regular, MUTED)

  page.drawRectangle({ x: 0, y: 0, width: PAGE.width, height: 92, color: PAPER })
  ui.text('Prepared by Rishav Mishra', MARGIN, 52, 12, fonts.semibold, NAVY)
  ui.text('rishavmishra.com', MARGIN, 34, 11, fonts.regular, ACCENT)
}

function drawCards(ui, fonts, report) {
  ui.heading('Executive summary')
  const weakest = report.weakestArea
  const quick = report.quickWin || report.workflows[0]
  const cards = [
    { label: report.scoreLabel, value: `${report.overall} / 100`, detail: scoreTone(report.overall) },
    { label: 'Weakest area', value: weakest.title, detail: `${weakest.score} / 100` },
    { label: 'Top quick win', value: quick.title, detail: quick.tag || 'Start here' },
  ]
  if (report.cost) {
    cards.push({
      label: 'Cost of inaction',
      value: `${report.cost.monthlyLabel} / month`,
      detail: 'Estimate from your numbers',
    })
  } else if (report.path === 'personal') {
    cards.push({
      label: 'Time you named',
      value: `${report.hoursLabel} hrs / week`,
      detail: 'Your own estimate',
    })
  }

  const gap = 10
  const cardW = (ui.contentWidth - gap) / 2
  const cardH = 78
  cards.forEach((card, index) => {
    const col = index % 2
    if (col === 0) ui.ensure(cardH + 8)
    const x = MARGIN + col * (cardW + gap)
    const drawY = ui.y - cardH
    ui.page.drawRectangle({
      x,
      y: drawY,
      width: cardW,
      height: cardH,
      color: index === 0 ? ACCENT_SOFT : PAPER,
    })
    ui.text(card.label.toUpperCase(), x + 12, drawY + 56, 8, fonts.medium, ACCENT)
    const valueLines = wrapText(card.value, fonts.semibold, 11, cardW - 24).slice(0, 2)
    valueLines.forEach((line, lineIndex) => {
      ui.text(line, x + 12, drawY + 36 - lineIndex * 13, 11, fonts.semibold, NAVY)
    })
    ui.text(card.detail, x + 12, drawY + 12, 9, fonts.regular, MUTED)
    if (col === 1 || index === cards.length - 1) ui.y = drawY - 12
  })
}

function drawBars(ui, fonts, report) {
  ui.heading('Area scores')
  ui.paragraph('Red under 40, amber 40–69, green 70 and above. Scores come from your answers.', {
    size: 9,
    color: MUTED,
    after: 10,
  })
  const labelW = 168
  const barW = ui.contentWidth - labelW - 42
  for (const area of report.areas) {
    ui.ensure(28)
    const short = area.title.replace(' & ', ' / ')
    ui.text(short, MARGIN, ui.y - 11, 9, fonts.medium, INK)
    const barX = MARGIN + labelW
    const barY = ui.y - 14
    ui.page.drawRectangle({ x: barX, y: barY, width: barW, height: 10, color: PAPER })
    ui.page.drawRectangle({
      x: barX,
      y: barY,
      width: Math.max(3, (barW * area.score) / 100),
      height: 10,
      color: scoreColor(area.score),
    })
    ui.text(String(area.score), barX + barW + 8, ui.y - 12, 9, fonts.semibold, scoreColor(area.score))
    ui.y -= 26
  }
  ui.y -= 6
}

function drawSwot(ui, fonts, report) {
  ui.heading('SWOT')
  ui.paragraph(report.swot.note, { size: 9, color: MUTED, after: 8 })
  const cells = [
    ['Strengths', report.swot.strengths.slice(0, 4), CARD.strength],
    ['Weaknesses', report.swot.weaknesses.slice(0, 4), CARD.weakness],
    ['Opportunities', report.swot.opportunities.slice(0, 4), CARD.opportunity],
    ['Threats', report.swot.threats.slice(0, 4), CARD.threat],
  ]
  const gap = 10
  const cellW = (ui.contentWidth - gap) / 2
  const cellH = 168
  ui.ensure(cellH * 2 + gap + 8)
  cells.forEach((cell, index) => {
    const col = index % 2
    const row = Math.floor(index / 2)
    const x = MARGIN + col * (cellW + gap)
    const y = ui.y - cellH - row * (cellH + gap)
    ui.page.drawRectangle({ x, y, width: cellW, height: cellH, color: cell[2].bg })
    ui.text(cell[0], x + 10, y + cellH - 18, 11, fonts.semibold, cell[2].fg)
    let textY = y + cellH - 36
    for (const item of cell[1]) {
      const lines = wrapText(item, fonts.regular, 8.5, cellW - 28).slice(0, 2)
      lines.forEach((line, lineIndex) => {
        ui.page.drawText(lineIndex === 0 ? `• ${line}` : line, {
          x: x + (lineIndex === 0 ? 10 : 18),
          y: textY,
          size: 8.5,
          font: fonts.regular,
          color: INK,
        })
        textY -= 11
      })
      textY -= 3
    }
  })
  ui.y -= cellH * 2 + gap + 8
}

function drawWorkflow(ui, fonts, item, business) {
  const chips = business
    ? ['Trigger', ...(item.steps || []).map((_, i) => `Step ${i + 1}`), 'Result']
    : [...(item.steps || []).map((_, i) => `Step ${i + 1}`), 'Result']
  const details = business
    ? [item.trigger, ...(item.steps || []), item.result]
    : [...(item.steps || []), item.result]
  ui.ensure(36)
  ui.paragraph(`${item.rank}. ${item.title}`, { size: 12, font: fonts.semibold, after: 2 })
  if (item.tag) ui.paragraph(item.tag, { size: 9, font: fonts.medium, color: ACCENT, after: 4 })
  if (item.why) ui.paragraph(item.why, { size: 9, color: MUTED, after: 6 })

  let x = MARGIN
  const chipY = () => ui.y - 16
  ui.ensure(22)
  chips.forEach((chip, index) => {
    const w = fonts.medium.widthOfTextAtSize(chip, 8) + 12
    if (x + w > PAGE.width - MARGIN) {
      ui.y -= 22
      ui.ensure(22)
      x = MARGIN
    }
    ui.page.drawRectangle({ x, y: chipY(), width: w, height: 16, color: index === chips.length - 1 ? ACCENT : NAVY })
    ui.text(chip, x + 6, chipY() + 4, 8, fonts.medium, WHITE)
    x += w
    if (index < chips.length - 1) {
      ui.text('→', x + 3, chipY() + 3, 9, fonts.bold, ACCENT)
      x += 14
    }
  })
  ui.y -= 26
  details.forEach((detail, index) => {
    ui.paragraph(`${chips[index]}: ${detail}`, { size: 9, after: 3 })
  })
  ui.y -= 6
}

function drawTimeline(ui, fonts, report) {
  ui.heading(report.path === 'business' ? 'Roadmap' : 'Two-week plan')
  const phases = report.roadmap.slice(0, 3)
  const gap = 8
  const colW = (ui.contentWidth - gap * 2) / 3
  const colH = 210
  ui.ensure(colH + 8)
  phases.forEach((phase, index) => {
    const x = MARGIN + index * (colW + gap)
    const y = ui.y - colH
    ui.page.drawRectangle({ x, y, width: colW, height: colH, color: PAPER })
    ui.page.drawRectangle({ x, y: y + colH - 6, width: colW, height: 6, color: ACCENT })
    const titleLines = wrapText(phase.phase, fonts.semibold, 10, colW - 16)
    titleLines.forEach((line, lineIndex) => {
      ui.text(line, x + 8, y + colH - 24 - lineIndex * 12, 10, fonts.semibold, NAVY)
    })
    let textY = y + colH - 48
    for (const item of phase.items) {
      const lines = wrapText(item, fonts.regular, 8, colW - 18).slice(0, 4)
      for (const line of lines) {
        if (textY < y + 10) break
        ui.page.drawText(line, { x: x + 8, y: textY, size: 8, font: fonts.regular, color: INK })
        textY -= 10
      }
      textY -= 4
    }
  })
  ui.y -= colH + 12
}

function drawCta(ui, fonts, doc, report) {
  ui.newPage()
  ui.heading('Next step')
  ui.paragraph(
    report.path === 'business'
      ? 'Book a 30-minute call to walk through this plan.'
      : 'Book a 30-minute call if you want this setup done with you.',
    { size: 12, font: fonts.medium },
  )

  const boxY = ui.y - 168
  ui.page.drawRectangle({ x: MARGIN, y: boxY, width: ui.contentWidth, height: 168, color: NAVY })
  ui.text('What happens on the call', MARGIN + 16, boxY + 140, 12, fonts.semibold, WHITE)
  const points = [
    'We pick the first workflow or setup from this report.',
    'We map the trigger, the owner, and the tools you already use.',
    'You leave with a clear first step, whether or not we work together.',
  ]
  points.forEach((point, index) => {
    const lines = wrapText(point, fonts.regular, 10, ui.contentWidth - 40)
    lines.forEach((line, lineIndex) => {
      ui.text(line, MARGIN + 16, boxY + 116 - index * 28 - lineIndex * 12, 10, fonts.regular, rgb(0.93, 0.95, 0.94))
    })
  })
  ui.y = boxY - 24

  const calendly = 'https://calendly.com/rishavmishra1/discovery-call-with-rishav'
  ui.paragraph('Book the call', { size: 10, font: fonts.medium, color: ACCENT, after: 2 })
  const linkLabel = 'Open the Calendly booking page'
  ui.ensure(16)
  ui.text(linkLabel, MARGIN, ui.y - 11, 11, fonts.semibold, NAVY)
  addLink(ui.page, [MARGIN, ui.y - 14, MARGIN + fonts.semibold.widthOfTextAtSize(linkLabel, 11), ui.y + 2], calendly)
  ui.y -= 16
  ui.paragraph(calendly, { size: 8, color: MUTED, after: 6 })
  ui.paragraph('Email: rishavmishra1@gmail.com', { size: 11, font: fonts.medium })
  ui.paragraph('Reply to the report email if it arrived in your inbox. That reply goes to Rishav.', { size: 9, color: MUTED })
  void doc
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
  const ui = createDoc({ doc, fonts })
  const dateLabel = preparedOn.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

  drawCover(ui, fonts, { report, lead, dateLabel })

  ui.newPage()
  drawCards(ui, fonts, report)
  drawBars(ui, fonts, report)

  ui.newPage()
  drawSwot(ui, fonts, report)

  ui.newPage()
  ui.heading('Findings by area')
  ui.page.drawRectangle({ x: MARGIN, y: ui.y - 42, width: ui.contentWidth, height: 42, color: PAPER })
  ui.text('YOUR CURRENT TOOLS', MARGIN + 12, ui.y - 16, 8, fonts.medium, ACCENT)
  const toolLines = wrapText(report.toolsLabel || 'No tools named', fonts.regular, 10, ui.contentWidth - 24)
  ui.text(toolLines[0], MARGIN + 12, ui.y - 32, 10, fonts.regular, INK)
  ui.y -= 54
  if (toolLines.length > 1) ui.paragraph(toolLines.slice(1).join(' '), { size: 10 })

  for (const area of report.areas) {
    ui.paragraph(`${area.title}  ·  ${area.score}/100`, { size: 11, font: fonts.semibold, after: 2 })
    ui.paragraph(area.finding, { size: 10, color: MUTED, after: 8 })
  }

  ui.newPage()
  ui.heading(report.path === 'business' ? 'Recommended workflows' : 'Recommended setups')
  for (const item of report.workflows) drawWorkflow(ui, fonts, item, report.path === 'business')

  ui.newPage()
  drawTimeline(ui, fonts, report)
  ui.heading('How we would work together')
  for (const step of report.process) {
    ui.paragraph(step.title, { size: 11, font: fonts.semibold, after: 1 })
    ui.paragraph(step.copy, { size: 9.5, color: MUTED, after: 6 })
  }

  drawCta(ui, fonts, doc, report)
  ui.footerAll()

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
