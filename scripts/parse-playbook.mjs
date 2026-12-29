import fs from 'node:fs'
import path from 'node:path'

const sourcePath = process.argv[2]
const outDir = process.argv[3] || new URL('../src/audit/playbooks', import.meta.url).pathname

if (!sourcePath) {
  console.error('Usage: node scripts/parse-playbook.mjs <playbook.md> [outDir]')
  process.exit(1)
}

const AREAS = [
  { id: 'marketing', title: 'Marketing & lead gen' },
  { id: 'sales', title: 'Sales & follow-up' },
  { id: 'delivery', title: 'Delivery & operations' },
  { id: 'money', title: 'Money' },
  { id: 'service', title: 'Customer service & retention' },
  { id: 'team', title: 'Team & owner dependency' },
  { id: 'systems', title: 'Systems, data & reporting' },
]

const PERSONAL_AREAS = [
  { id: 'inbox', title: 'Email & inbox' },
  { id: 'meetings', title: 'Meetings & calendar' },
  { id: 'research', title: 'Research & information capture' },
  { id: 'writing', title: 'Writing & content' },
  { id: 'admin', title: 'Personal admin & finance' },
  { id: 'learning', title: 'Learning & knowledge' },
  { id: 'systems', title: 'Tools, workflows & daily systems' },
]

const INDUSTRY_IDS = {
  'Dental & Medical Clinics': 'dental',
  'Law & Accounting / CPA Firms': 'law-accounting',
  'Marketing, PR & Creative Agencies': 'agency',
  'Real Estate Brokerages & Agents': 'real-estate',
  'Home Services (Plumbing, HVAC, Cleaning, Electrical, Landscaping)': 'home-services',
  'E-commerce & Retail': 'ecommerce',
  'Coaches, Consultants & Training Businesses': 'coaches',
  'Other Business (Generic Fallback)': 'other',
}

function clean(value) {
  return String(value || '')
    .replace(/\\([.*_#[\]()>`+\-!|~])/g, '$1')
    .replace(/`/g, '')
    .replace(/\*\*/g, '')
    .replace(/^\*|\*$/g, '')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
}

function sentence(value) {
  let text = clean(value)
    .replace(/^\*+|\*+$/g, '')
    .replace(/^["“]|["”]$/g, '')
    .replace(/^\*+|\*+$/g, '')
    .trim()
  if (!text) return ''
  text = text.replace(/\s+([,.!?])/g, '$1')
  if (!/[.!?]$/.test(text)) text += '.'
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function cells(line) {
  return line
    .split('|')
    .slice(1, -1)
    .map((cell) => clean(cell))
}

function parseCondition(raw) {
  const text = clean(raw).replace(/`/g, '')
  const match = text.match(/^(P?Q\d+)\s*(<=|≥|>=|≤|=|<|>)\s*(\d+)$/i)
  if (!match) return null
  const op = match[2] === '≤' || match[2] === '<=' ? '<=' : match[2] === '≥' || match[2] === '>=' ? '>=' : match[2]
  return { question: match[1].toUpperCase().replace('PQ', 'PQ'), op, value: Number(match[3]) }
}

function parseRuleExpr(raw) {
  const text = clean(raw).replace(/`/g, '')
  const parts = text.split(/\s+(AND|OR)\s+/i)
  const conditions = []
  const joins = []
  for (const part of parts) {
    if (/^(AND|OR)$/i.test(part)) joins.push(part.toUpperCase())
    else {
      const condition = parseCondition(part)
      if (condition) conditions.push(condition)
    }
  }
  return { conditions, joins }
}

function parseTriggers(raw) {
  return clean(raw)
    .split(',')
    .map((part) => parseCondition(part))
    .filter(Boolean)
}

function areaForQuestion(id, personal) {
  const num = Number(String(id).replace(/\D/g, ''))
  const index = Math.ceil(num / 2) - 1
  return (personal ? PERSONAL_AREAS : AREAS)[index]?.id
}

function parseQuestionTable(lines, personal) {
  const questions = []
  let current = null
  for (const line of lines) {
    if (!line.startsWith('|') || line.includes(':----') || line.includes('Tap Options')) continue
    const row = cells(line)
    if (row.length < 4) continue
    const header = row[0]
    const qMatch = header.match(/(P?Q\d+)/i)
    if (qMatch) {
      const id = qMatch[1].toUpperCase()
      current = {
        id,
        area: areaForQuestion(id, personal),
        prompt: clean(row[1]),
        options: [],
      }
      questions.push(current)
    }
    if (!current) continue
    const label = clean(row[2] || row[1])
    const score = Number(row[3])
    if (!label || !Number.isFinite(score)) continue
    if (qMatch && !row[2]) continue
    const optionLabel = qMatch ? clean(row[2]) : clean(row[2] || row[1])
    const optionScore = qMatch ? Number(row[3]) : Number(row[3])
    if (!optionLabel || !Number.isFinite(optionScore)) continue
    current.options.push({
      id: `${current.id.toLowerCase()}-${optionScore}`,
      label: optionLabel,
      score: optionScore,
      signal: clean(row[4] || ''),
    })
  }
  return questions.filter((item) => item.options.length === 4)
}

function parseAutomationTable(lines, personal) {
  const items = []
  for (const line of lines) {
    if (!line.startsWith('|') || line.includes(':----') || line.includes('Automation Name')) continue
    const row = cells(line)
    if (row.length < 7) continue
    const flow = clean(row[2]).split('→').map((part) => clean(part)).filter(Boolean)
    const tier = /bigger/i.test(row[4]) ? 'Bigger project' : 'Quick win'
    items.push({
      id: `${personal ? 'p' : 'a'}${clean(row[0])}`,
      title: clean(row[1]),
      trigger: flow[0] || '',
      steps: flow.slice(1, -1),
      result: flow[flow.length - 1] || '',
      tools: clean(row[3]),
      tag: tier,
      ease: tier === 'Quick win' ? 5 : 3,
      impact: 4,
      triggers: parseTriggers(row[5]),
      benefit: sentence(row[6]),
      area: areaForQuestion((parseTriggers(row[5])[0] || {}).question || 'Q1', personal),
    })
  }
  return items
}

function parseSwot(lines) {
  const rules = []
  for (const line of lines) {
    const match = line.match(/^\s*-\s+\*\*(Strength|Weakness|Opportunity|Threat):\*\*\s*(.+)$/i)
    if (!match) continue
    const rest = match[2]
    const split = rest.split('→')
    rules.push({
      quadrant: match[1].toLowerCase(),
      when: parseRuleExpr(split[0] || ''),
      text: sentence(split.slice(1).join('→')),
    })
  }
  return rules
}

function parseWebsiteChecks(lines) {
  return lines
    .filter((line) => /^\s*\d+\.\s+/.test(line))
    .map((line) => sentence(line.replace(/^\s*\d+\.\s+/, '').replace(/\*\*/g, '')))
    .filter((line) => !/Launch scope|Category splits|Quiz length|Website check depth|Stack branding/i.test(line))
}

function sliceBetween(all, start, end) {
  const from = all.findIndex((line, index) => index >= start && line.trim() === startLine(start, all))
  return { from, to: end }
}

function startLine() {
  return ''
}

const markdown = fs.readFileSync(sourcePath, 'utf8').replace(/\r/g, '')
const lines = markdown.split('\n')

function headingIndex(prefix) {
  return lines.findIndex((line) => line.startsWith(prefix))
}

fs.mkdirSync(outDir, { recursive: true })

const industryHeadings = Object.keys(INDUSTRY_IDS).map((title) => ({
  title,
  id: INDUSTRY_IDS[title],
  index: lines.findIndex((line) => line.includes(title) && line.startsWith('###')),
}))

for (let i = 0; i < industryHeadings.length; i += 1) {
  const current = industryHeadings[i]
  const nextIndex = i + 1 < industryHeadings.length ? industryHeadings[i + 1].index : lines.findIndex((line) => /^## 4/.test(line))
  const section = lines.slice(current.index, nextIndex)
  const hookLine = section.find((line) => line.startsWith('*') && line.endsWith('*') && !line.startsWith('**'))
  const qStart = section.findIndex((line) => line.includes('Questions (14'))
  const aStart = section.findIndex((line) => line.includes('Automation Library'))
  const sStart = section.findIndex((line) => line.includes('SWOT Rules'))
  const wStart = section.findIndex((line) => line.includes('Priority Website Checks'))
  const playbook = {
    id: current.id,
    title: current.title.replace(' (Generic Fallback)', '').replace(' (Plumbing, HVAC, Cleaning, Electrical, Landscaping)', ''),
    pickerLabel: current.title.replace(' (Generic Fallback)', ''),
    hook: sentence(hookLine || ''),
    areas: AREAS,
    questions: parseQuestionTable(section.slice(qStart, aStart), false),
    automations: parseAutomationTable(section.slice(aStart, sStart), false),
    swot: parseSwot(section.slice(sStart, wStart > 0 ? wStart : section.length)),
    websiteChecks: parseWebsiteChecks(section.slice(wStart > 0 ? wStart : section.length)),
  }
  if (playbook.questions.length !== 14) {
    throw new Error(`${current.id} parsed ${playbook.questions.length} questions`)
  }
  if (playbook.automations.length < 8) {
    throw new Error(`${current.id} parsed ${playbook.automations.length} automations`)
  }
  fs.writeFileSync(path.join(outDir, `${current.id}.json`), `${JSON.stringify(playbook, null, 2)}\n`)
  console.log(current.id, playbook.questions.length, playbook.automations.length, playbook.swot.length, playbook.websiteChecks.length)
}

const personalStart = lines.findIndex((line) => /^## 4/.test(line))
const personalEnd = lines.findIndex((line) => /^## 5/.test(line))
const personalSection = lines.slice(personalStart, personalEnd)
  const personalHook = personalSection.find((line) => line.startsWith('*') && line.includes('Most knowledge'))
const pqStart = personalSection.findIndex((line) => line.includes('7 Personal Productivity Areas'))
const paStart = personalSection.findIndex((line) => line.includes('Personal Automation Library'))
const psStart = personalSection.findIndex((line) => line.includes('Personal Path SWOT'))
const personal = {
  id: 'personal',
  title: 'Personal AI productivity',
  hook: sentence(personalHook || ''),
  areas: PERSONAL_AREAS,
  context: [
    {
      id: 'role',
      prompt: 'What best describes your role?',
      type: 'single',
      options: [
        { id: 'executive', label: 'Executive or manager' },
        { id: 'founder', label: 'Founder or solopreneur' },
        { id: 'individual', label: 'Individual contributor or specialist' },
        { id: 'freelancer', label: 'Freelancer or creator' },
        { id: 'student', label: 'Student or researcher' },
      ],
    },
    {
      id: 'ecosystem',
      prompt: 'Which tools do you use most days?',
      type: 'multi',
      options: [
        { id: 'google', label: 'Google Workspace' },
        { id: 'microsoft', label: 'Microsoft 365' },
        { id: 'apple', label: 'Apple apps' },
        { id: 'notes', label: 'Notion or Obsidian' },
        { id: 'chat', label: 'WhatsApp, Telegram, or Slack' },
      ],
    },
    {
      id: 'hours',
      prompt: 'Roughly how many hours a week go to repetitive digital admin?',
      type: 'single',
      options: [
        { id: 'lt3', label: 'Under 3 hours', midpoint: 1.5, hoursLabel: 'under 3' },
        { id: '3to6', label: '3–6 hours', midpoint: 4.5, hoursLabel: 'about 3–6' },
        { id: '6to12', label: '6–12 hours', midpoint: 9, hoursLabel: 'about 6–12' },
        { id: 'gt12', label: '12 or more hours', midpoint: 14, hoursLabel: '12 or more' },
      ],
    },
    {
      id: 'goal',
      prompt: 'What is your main goal for the next 90 days?',
      type: 'single',
      options: [
        { id: 'inbox', label: 'Tame inbox and meetings' },
        { id: 'write', label: 'Write and publish faster' },
        { id: 'research', label: 'Learn and research more effectively' },
        { id: 'admin', label: 'Organise personal admin and finances' },
        { id: 'workflows', label: 'Build my first custom AI workflows' },
      ],
    },
  ],
  questions: parseQuestionTable(personalSection.slice(pqStart, paStart), true),
  automations: parseAutomationTable(personalSection.slice(paStart, psStart), true),
  swot: parseSwot(personalSection.slice(psStart)),
}
if (personal.questions.length !== 14) throw new Error(`personal parsed ${personal.questions.length} questions`)
fs.writeFileSync(path.join(outDir, 'personal.json'), `${JSON.stringify(personal, null, 2)}\n`)
console.log('personal', personal.questions.length, personal.automations.length, personal.swot.length)

const index = {
  areas: AREAS,
  personalAreas: PERSONAL_AREAS,
  industries: industryHeadings.map((item) => ({ id: item.id, title: INDUSTRY_IDS[item.title] && item.title.replace(' (Generic Fallback)', '') })),
}
fs.writeFileSync(path.join(outDir, 'index.json'), `${JSON.stringify(index, null, 2)}\n`)
void sliceBetween
void headingIndex
