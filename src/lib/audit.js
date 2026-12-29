import { projects } from '../data.js'
import {
  BUSINESS_COPY,
  PERSONAL_COPY,
  copyFor,
  listCopy,
  toolDisplayName,
  toolsSentence,
} from './audit-copy.js'

export const PATH_QUESTION = {
  id: 'path',
  prompt: 'What should this audit focus on?',
  help: 'Pick the path that matches the work you want to improve. You can go back if you change your mind.',
  type: 'single',
  options: [
    { id: 'personal', label: 'Personal / my own work', detail: 'Email, meetings, research, writing, and daily admin' },
    { id: 'business', label: 'My business / team', detail: 'Leads, bookings, operations, customers, and reporting' },
  ],
}

export const BUSINESS_QUESTIONS = [
  {
    id: 'industry',
    prompt: 'What kind of business is this?',
    help: 'A close match is enough.',
    type: 'single',
    options: [
      { id: 'services', label: 'Professional services' },
      { id: 'trade', label: 'Trade, field, or local services' },
      { id: 'commerce', label: 'Product, retail, or e-commerce' },
      { id: 'agency', label: 'Agency or studio' },
      { id: 'education', label: 'Education, coaching, or community' },
      { id: 'other', label: 'Something else' },
    ],
  },
  {
    id: 'website',
    prompt: 'What is the business website?',
    help: 'Optional. If you share a URL, we check the homepage while you answer the remaining questions.',
    type: 'website',
  },
  {
    id: 'teamSize',
    prompt: 'How large is the team?',
    help: 'Include yourself.',
    type: 'single',
    options: [
      { id: 'solo', label: 'Just me' },
      { id: 'small', label: '2–5 people' },
      { id: 'medium', label: '6–20 people' },
      { id: 'large', label: 'More than 20 people' },
    ],
  },
  {
    id: 'leads',
    prompt: 'How do new leads usually come in?',
    help: 'Choose the main path, even if a few arrive another way.',
    type: 'single',
    options: [
      { id: 'crm', label: 'They land in a CRM or pipeline tool' },
      { id: 'form', label: 'Website or form, then someone copies them across' },
      { id: 'email', label: 'Mostly email' },
      { id: 'whatsapp', label: 'Mostly WhatsApp or chat' },
      { id: 'mixed', label: 'A mix of inbox, chat, and notes' },
    ],
  },
  {
    id: 'replySpeed',
    prompt: 'How fast does a new enquiry usually get a reply?',
    help: 'Use the typical case, not the best day.',
    type: 'single',
    options: [
      { id: 'minutes', label: 'Within minutes' },
      { id: 'hour', label: 'Within an hour' },
      { id: 'same_day', label: 'Same day' },
      { id: 'next_day', label: 'The next day' },
      { id: 'slower', label: 'Longer than a day, or it depends who sees it' },
    ],
  },
  {
    id: 'sales',
    prompt: 'How are bookings or sales handled after that first reply?',
    help: 'Think about the path from interest to a confirmed next step.',
    type: 'single',
    options: [
      { id: 'tool', label: 'A booking or CRM tool keeps the next step visible' },
      { id: 'calendar', label: 'Someone offers times and updates the calendar by hand' },
      { id: 'chat', label: 'It happens in back-and-forth messages' },
      { id: 'sheet', label: 'A spreadsheet or list tracks who is where' },
      { id: 'unclear', label: 'There is no clear owner or next step' },
    ],
  },
  {
    id: 'invoicing',
    prompt: 'How are invoicing and payment follow-up done?',
    help: 'Include reminders for unpaid invoices.',
    type: 'single',
    options: [
      { id: 'auto', label: 'An accounting tool sends invoices and reminders' },
      { id: 'tool_chase', label: 'An accounting tool sends invoices, reminders are manual' },
      { id: 'sheet', label: 'Spreadsheets, documents, or email drafts' },
      { id: 'memory', label: 'Mostly from memory or a chat thread' },
    ],
  },
  {
    id: 'support',
    prompt: 'How are customer questions and support handled?',
    help: 'Think about the questions that come up again and again.',
    type: 'single',
    options: [
      { id: 'library', label: 'There is a help page, macros, or a shared answer library' },
      { id: 'templates', label: 'People reuse saved replies when they remember' },
      { id: 'repeat', label: 'The same person answers the same questions by hand' },
      { id: 'adhoc', label: 'Whoever sees the message first replies' },
    ],
  },
  {
    id: 'reporting',
    prompt: 'How is reporting done?',
    help: 'This can be sales, delivery, cash, or weekly status.',
    type: 'single',
    options: [
      { id: 'dashboard', label: 'A dashboard or tool already shows the main numbers' },
      { id: 'sheet', label: 'Someone updates a spreadsheet each week' },
      { id: 'scramble', label: 'Numbers are pulled together when someone asks' },
      { id: 'rare', label: 'Reporting is rare or lives in people’s heads' },
    ],
  },
  {
    id: 'tools',
    prompt: 'Which tools does the team already use?',
    help: 'Select every tool that is part of a normal week.',
    type: 'multi',
    options: [
      { id: 'email', label: 'Email' },
      { id: 'whatsapp', label: 'WhatsApp or chat' },
      { id: 'sheets', label: 'Google Sheets' },
      { id: 'crm', label: 'CRM' },
      { id: 'calendar', label: 'Calendar' },
      { id: 'accounting', label: 'Accounting or invoicing' },
      { id: 'forms', label: 'Website or forms' },
      { id: 'pm', label: 'Project or task board' },
      { id: 'docs', label: 'Docs or shared files' },
    ],
  },
  {
    id: 'capacity',
    prompt: 'How much manual admin does the team carry, and what is the goal?',
    help: 'Hours and the hourly value should be your own numbers. The hourly value is optional.',
    type: 'capacity',
    hoursOptions: [
      { id: 'lt5', label: 'Under 5 hours a week', midpoint: 2.5, hoursLabel: 'under 5' },
      { id: '5to10', label: '5–10 hours a week', midpoint: 7.5, hoursLabel: 'about 5–10' },
      { id: '10to20', label: '10–20 hours a week', midpoint: 15, hoursLabel: 'about 10–20' },
      { id: 'gt20', label: 'More than 20 hours a week', midpoint: 25, hoursLabel: 'more than 20' },
    ],
    goalOptions: [
      { id: 'leads', label: 'Stop losing or delaying leads' },
      { id: 'time', label: 'Give the team time back' },
      { id: 'cash', label: 'Collect payments with less chasing' },
      { id: 'customers', label: 'Answer customers more consistently' },
      { id: 'grow', label: 'Grow without adding admin headcount yet' },
    ],
  },
]

export const PERSONAL_QUESTIONS = [
  {
    id: 'role',
    prompt: 'Which of these best describes your work?',
    help: 'This only changes the examples in the report.',
    type: 'single',
    options: [
      { id: 'independent', label: 'Independent professional or freelancer' },
      { id: 'employee', label: 'Employee focused on my own output' },
      { id: 'creator', label: 'Creator, writer, or researcher' },
      { id: 'student', label: 'Student or someone changing roles' },
      { id: 'other', label: 'Something else' },
    ],
  },
  {
    id: 'day',
    prompt: 'What fills most of your day?',
    help: 'Select every item that regularly takes attention.',
    type: 'multi',
    options: [
      { id: 'email', label: 'Email' },
      { id: 'meetings', label: 'Meetings' },
      { id: 'research', label: 'Research' },
      { id: 'writing', label: 'Writing' },
      { id: 'admin', label: 'Admin' },
      { id: 'content', label: 'Content' },
    ],
  },
  {
    id: 'tools',
    prompt: 'Which tools do you use daily?',
    help: 'Select the ones that already hold your work.',
    type: 'multi',
    options: [
      { id: 'email', label: 'Email' },
      { id: 'calendar', label: 'Calendar' },
      { id: 'docs', label: 'Docs or notes' },
      { id: 'sheets', label: 'Google Sheets' },
      { id: 'chat', label: 'Chat or messaging' },
      { id: 'browser', label: 'Browser research' },
      { id: 'tasks', label: 'A task list' },
    ],
  },
  {
    id: 'aiTried',
    prompt: 'Which AI tools have you already tried?',
    help: 'There is no wrong answer.',
    type: 'single',
    options: [
      { id: 'none', label: 'I have not really started' },
      { id: 'chat', label: 'A chatbot, now and then' },
      { id: 'weekly', label: 'I use AI most weeks for drafts or research' },
      { id: 'daily', label: 'AI is already part of my daily work' },
    ],
  },
  {
    id: 'comfort',
    prompt: 'How comfortable are you setting this up yourself?',
    help: 'This changes how guided the first steps are.',
    type: 'single',
    options: [
      { id: 'low', label: 'I want a simple, done-with-me start' },
      { id: 'medium', label: 'I can follow a clear setup if the steps are written down' },
      { id: 'high', label: 'I am happy to configure tools myself' },
    ],
  },
  {
    id: 'hours',
    prompt: 'How many hours a week do you lose to repetitive work?',
    help: 'Use your own estimate. The report will quote this number back.',
    type: 'single',
    options: [
      { id: 'lt2', label: 'Less than 2 hours', midpoint: 1, hoursLabel: 'under 2' },
      { id: '2to5', label: '2–5 hours', midpoint: 3.5, hoursLabel: 'about 2–5' },
      { id: '5to10', label: '5–10 hours', midpoint: 7.5, hoursLabel: 'about 5–10' },
      { id: 'gt10', label: 'More than 10 hours', midpoint: 12, hoursLabel: 'more than 10' },
    ],
  },
  {
    id: 'goal',
    prompt: 'What would a useful result look like?',
    help: 'Choose the outcome that matters most right now.',
    type: 'single',
    options: [
      { id: 'time', label: 'Get time back each week' },
      { id: 'focus', label: 'Protect focus for the work that matters' },
      { id: 'quality', label: 'Produce better drafts with less rewriting' },
      { id: 'system', label: 'Have a simple daily AI routine I can keep' },
    ],
  },
]

const BUSINESS_AREAS = [
  { id: 'leads', title: 'Lead capture & follow-up' },
  { id: 'sales', title: 'Sales & bookings' },
  { id: 'ops', title: 'Operations & admin' },
  { id: 'customers', title: 'Customer communication' },
  { id: 'reporting', title: 'Reporting & insights' },
]

const PERSONAL_AREAS = [
  { id: 'inbox', title: 'Inbox & communication' },
  { id: 'meetings', title: 'Meetings & follow-through' },
  { id: 'thinking', title: 'Research & writing' },
  { id: 'admin', title: 'Admin & task flow' },
  { id: 'adoption', title: 'AI setup & routine' },
]

function clamp(value) {
  return Math.max(0, Math.min(100, Math.round(value)))
}

function findQuestion(list, id) {
  return list.find((item) => item.id === id)
}

function labelFor(list, questionId, value) {
  const question =
    findQuestion(list, questionId) ||
    (questionId === 'hours' || questionId === 'goal' ? findQuestion(list, 'capacity') : null)
  if (!question) return Array.isArray(value) ? value.join(', ') : value || ''
  if (question.type === 'capacity') {
    if (questionId === 'hours') {
      return question.hoursOptions.find((option) => option.id === value)?.label || value
    }
    if (questionId === 'goal') {
      return question.goalOptions.find((option) => option.id === value)?.label || value
    }
  }
  const options = question.options || []
  if (Array.isArray(value)) {
    return value.map((id) => options.find((option) => option.id === id)?.label || id).join(', ')
  }
  return options.find((option) => option.id === value)?.label || value || ''
}

function hoursMeta(path, answers) {
  if (path === 'business') {
    const option = BUSINESS_QUESTIONS.find((item) => item.id === 'capacity').hoursOptions.find((item) => item.id === answers.hours)
    return option || { midpoint: 0, hoursLabel: 'the hours you entered', label: '' }
  }
  const option = PERSONAL_QUESTIONS.find((item) => item.id === 'hours').options.find((item) => item.id === answers.hours)
  return option || { midpoint: 0, hoursLabel: 'the hours you entered', label: '' }
}

function toolList(answers) {
  return Array.isArray(answers.tools) ? answers.tools : []
}

function namedTools(answers, fallback) {
  const names = toolList(answers).map(toolDisplayName).filter(Boolean)
  if (names.length === 0) return fallback
  if (names.length === 1) return names[0]
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

function scoreFromMap(value, map, fallback = 40) {
  return map[value] ?? fallback
}

function meaningFor(score) {
  if (score >= 75) return 'This area looks comparatively handled from the answers you gave.'
  if (score >= 50) return 'Some structure is already there, and a few handoffs still depend on memory.'
  if (score >= 30) return 'This area is likely taking more manual attention than it needs to.'
  return 'From your answers, this area looks mostly manual and easy to drop when the week gets busy.'
}

function caseStudyFor(areaId, path) {
  const byId = Object.fromEntries(projects.map((item) => [item.id, item]))
  if (path === 'personal') return byId.agrospace
  if (areaId === 'leads' || areaId === 'sales') return byId.idurar
  if (areaId === 'ops') return byId.oceanq
  if (areaId === 'reporting') return byId.agrospace
  if (areaId === 'customers') return byId.wellness
  return byId.idurar
}

export function questionsFor(answers) {
  if (answers.path === 'business') return [PATH_QUESTION, ...BUSINESS_QUESTIONS]
  if (answers.path === 'personal') return [PATH_QUESTION, ...PERSONAL_QUESTIONS]
  return [PATH_QUESTION]
}

export function emptyAnswers() {
  return {
    path: '',
    industry: '',
    website: '',
    websiteSkip: false,
    siteCheck: null,
    teamSize: '',
    leads: '',
    replySpeed: '',
    sales: '',
    invoicing: '',
    support: '',
    reporting: '',
    tools: [],
    hours: '',
    hourlyValue: '',
    currency: '',
    skipHourlyValue: false,
    goal: '',
    role: '',
    day: [],
    aiTried: '',
    comfort: '',
    company: '',
  }
}

export function isQuestionAnswered(question, answers) {
  if (!question) return false
  if (question.type === 'multi') return Array.isArray(answers[question.id]) && answers[question.id].length > 0
  if (question.type === 'capacity') {
    return Boolean(answers.hours && answers.goal)
  }
  if (question.type === 'website') {
    return Boolean(answers.websiteSkip || String(answers.website || '').trim())
  }
  return Boolean(answers[question.id])
}

export function isAuditComplete(answers) {
  const questions = questionsFor(answers)
  if (!answers.path) return false
  return questions.every((question) => isQuestionAnswered(question, answers))
}

function formatBusinessAnswers(answers) {
  const rows = [
    ['path', PATH_QUESTION, answers.path],
    ['industry', findQuestion(BUSINESS_QUESTIONS, 'industry'), answers.industry],
    ['website', findQuestion(BUSINESS_QUESTIONS, 'website'), answers.websiteSkip ? 'none' : answers.website],
    ['teamSize', findQuestion(BUSINESS_QUESTIONS, 'teamSize'), answers.teamSize],
    ['leads', findQuestion(BUSINESS_QUESTIONS, 'leads'), answers.leads],
    ['replySpeed', findQuestion(BUSINESS_QUESTIONS, 'replySpeed'), answers.replySpeed],
    ['sales', findQuestion(BUSINESS_QUESTIONS, 'sales'), answers.sales],
    ['invoicing', findQuestion(BUSINESS_QUESTIONS, 'invoicing'), answers.invoicing],
    ['support', findQuestion(BUSINESS_QUESTIONS, 'support'), answers.support],
    ['reporting', findQuestion(BUSINESS_QUESTIONS, 'reporting'), answers.reporting],
    ['tools', findQuestion(BUSINESS_QUESTIONS, 'tools'), answers.tools],
    ['hours', findQuestion(BUSINESS_QUESTIONS, 'capacity'), answers.hours],
    ['goal', findQuestion(BUSINESS_QUESTIONS, 'capacity'), answers.goal],
  ]
  const formatted = rows.map(([id, question, value]) => ({
    id,
    prompt: id === 'hours' ? 'Manual admin hours' : id === 'goal' ? 'Growth goal' : question.prompt,
    value,
    label:
      id === 'path'
        ? labelFor([PATH_QUESTION], 'path', value)
        : id === 'website'
          ? answers.websiteSkip
            ? 'No website was provided.'
            : String(answers.website || '').trim()
          : labelFor(BUSINESS_QUESTIONS, id, value),
  }))
  if (!answers.skipHourlyValue && String(answers.hourlyValue).trim()) {
    formatted.push({
      id: 'hourlyValue',
      prompt: 'Hourly value of team time',
      value: answers.hourlyValue,
      label: `${answers.currency ? `${answers.currency} ` : ''}${answers.hourlyValue}`.trim(),
    })
  }
  return formatted
}

function formatPersonalAnswers(answers) {
  return [PATH_QUESTION, ...PERSONAL_QUESTIONS].map((question) => ({
    id: question.id,
    prompt: question.prompt,
    value: answers[question.id],
    label: question.id === 'path' ? labelFor([PATH_QUESTION], 'path', answers.path) : labelFor(PERSONAL_QUESTIONS, question.id, answers[question.id]),
  }))
}

function costOfDoingNothing(answers) {
  if (answers.skipHourlyValue) return null
  const hourly = Number(String(answers.hourlyValue).replace(/,/g, ''))
  if (!Number.isFinite(hourly) || hourly <= 0) return null
  const hours = hoursMeta('business', answers)
  const weeklyHours = hours.midpoint
  const weekly = weeklyHours * hourly
  const monthly = weekly * 4
  const yearly = monthly * 12
  const currency = String(answers.currency || '').trim()
  const prefix = currency ? `${currency} ` : ''
  return {
    hourly,
    weeklyHours,
    hoursLabel: hours.hoursLabel,
    currency,
    weeklyLabel: `${prefix}${weekly.toLocaleString('en-US', { maximumFractionDigits: 0 })}`,
    monthlyLabel: `${prefix}${monthly.toLocaleString('en-US', { maximumFractionDigits: 0 })}`,
    yearlyLabel: `${prefix}${yearly.toLocaleString('en-US', { maximumFractionDigits: 0 })}`,
    note: `Estimate from your answers only: ${hours.hoursLabel} hours a week of manual admin, using ${weeklyHours} as the working figure for that range, multiplied by the hourly value you entered (${prefix}${hourly}). Monthly uses 4 weeks. This is not a promised saving.`,
  }
}

function siteFlags(answers) {
  return answers.siteCheck?.ok ? answers.siteCheck.flags || {} : null
}

function businessAreas(answers) {
  let leadScore = clamp(
    (scoreFromMap(answers.leads, { crm: 88, form: 62, email: 42, whatsapp: 38, mixed: 28 }) +
      scoreFromMap(answers.replySpeed, { minutes: 92, hour: 78, same_day: 58, next_day: 32, slower: 14 })) /
      2,
  )
  const flags = siteFlags(answers)
  if (flags) {
    if (flags.contactForm || flags.whatsapp || flags.liveChat) leadScore += 8
    if (flags.booking) leadScore += 6
    if (flags.emailOrPhone) leadScore += 4
    if (!flags.contactForm && !flags.whatsapp && !flags.liveChat && !flags.booking) leadScore -= 12
    if (!flags.https) leadScore -= 4
    leadScore = clamp(leadScore)
  }
  const salesScore = clamp(scoreFromMap(answers.sales, { tool: 88, calendar: 54, sheet: 40, chat: 28, unclear: 12 }))
  let opsScore = scoreFromMap(answers.invoicing, { auto: 88, tool_chase: 52, sheet: 30, memory: 14 })
  opsScore -= scoreFromMap(answers.hours, { lt5: 0, '5to10': 8, '10to20': 16, gt20: 24 }, 8)
  if (answers.teamSize === 'medium' || answers.teamSize === 'large') opsScore -= 6
  opsScore = clamp(opsScore)
  const customerScore = clamp(scoreFromMap(answers.support, { library: 86, templates: 62, repeat: 32, adhoc: 18 }))
  const reportingScore = clamp(scoreFromMap(answers.reporting, { dashboard: 88, sheet: 58, scramble: 28, rare: 14 }))

  const raw = {
    leads: leadScore,
    sales: salesScore,
    ops: opsScore,
    customers: customerScore,
    reporting: reportingScore,
  }

  return BUSINESS_AREAS.map((area) => ({
    ...area,
    score: raw[area.id],
    meaning: meaningFor(raw[area.id]),
  }))
}

function personalAreas(answers) {
  const day = Array.isArray(answers.day) ? answers.day : []
  const tools = toolList(answers)
  const hoursPenalty = scoreFromMap(answers.hours, { lt2: 8, '2to5': 16, '5to10': 26, gt10: 36 }, 16)
  const inbox = clamp((day.includes('email') ? 42 : 68) + (tools.includes('email') ? 6 : 0) - (answers.hours === 'gt10' ? 8 : 0))
  const meetings = clamp((day.includes('meetings') ? 40 : 70) + (tools.includes('calendar') ? 8 : 0))
  const thinking = clamp((day.includes('research') || day.includes('writing') || day.includes('content') ? 46 : 68) + (answers.aiTried === 'weekly' || answers.aiTried === 'daily' ? 12 : 0))
  const admin = clamp((day.includes('admin') ? 38 : 66) - (day.includes('admin') ? hoursPenalty / 3 : 0) + (tools.includes('tasks') ? 8 : 0))
  const adoption = clamp(
    scoreFromMap(answers.aiTried, { none: 22, chat: 40, weekly: 64, daily: 82 }) +
      scoreFromMap(answers.comfort, { low: -6, medium: 4, high: 10 }, 0),
  )

  const raw = { inbox, meetings, thinking, admin, adoption }
  return PERSONAL_AREAS.map((area) => ({
    ...area,
    score: raw[area.id],
    meaning: meaningFor(raw[area.id]),
  }))
}

function businessSlips(answers) {
  const slips = []
  if (['email', 'whatsapp', 'mixed', 'form'].includes(answers.leads)) {
    slips.push(`${copyFor(BUSINESS_COPY.leads, answers.leads)} Until those enquiries sit in one list, some of them can be missed.`)
  }
  if (['same_day', 'next_day', 'slower'].includes(answers.replySpeed)) {
    slips.push(`${copyFor(BUSINESS_COPY.replySpeed, answers.replySpeed)} A slower first reply is one of the easiest places for interest to cool.`)
  }
  if (['chat', 'calendar', 'sheet', 'unclear'].includes(answers.sales)) {
    slips.push(`${copyFor(BUSINESS_COPY.sales, answers.sales)} The next step can stall when that path gets busy.`)
  }
  if (['tool_chase', 'sheet', 'memory'].includes(answers.invoicing)) {
    slips.push(`${copyFor(BUSINESS_COPY.invoicing, answers.invoicing)} Unpaid invoices then depend on someone remembering to chase.`)
  }
  if (['repeat', 'adhoc', 'templates'].includes(answers.support)) {
    slips.push(`${copyFor(BUSINESS_COPY.support, answers.support)} Repeat questions keep returning to the same people.`)
  }
  if (['scramble', 'rare', 'sheet'].includes(answers.reporting)) {
    slips.push(`${copyFor(BUSINESS_COPY.reporting, answers.reporting)} Status then takes a separate effort instead of coming from the work itself.`)
  }
  if (['5to10', '10to20', 'gt20'].includes(answers.hours)) {
    slips.push(copyFor(BUSINESS_COPY.hours, answers.hours))
  }
  return slips.slice(0, 5)
}

function personalSlips(answers) {
  const day = Array.isArray(answers.day) ? answers.day : []
  const slips = []
  if (day.includes('email')) slips.push('Email takes a regular part of the day, so triage and first drafts can give that time back.')
  if (day.includes('meetings')) slips.push('Meetings take a regular part of the day, including the notes and follow-up afterwards.')
  if (day.includes('research') || day.includes('writing') || day.includes('content')) {
    slips.push('Research, writing, or content takes a regular part of the day, so a first draft from your notes can shorten the rewrite.')
  }
  if (day.includes('admin')) slips.push(PERSONAL_COPY.day.admin)
  slips.push(copyFor(PERSONAL_COPY.hours, answers.hours))
  if (answers.aiTried === 'none' || answers.aiTried === 'chat') {
    slips.push(copyFor(PERSONAL_COPY.aiTried, answers.aiTried))
  }
  return slips
}

function businessWorkflows(answers) {
  const tools = namedTools(answers, 'the tools you already use')
  const inbox = toolList(answers).includes('whatsapp') ? 'WhatsApp or chat' : toolList(answers).includes('email') ? 'email' : 'the inbox you already use'
  const list = toolList(answers).includes('crm') ? 'your CRM' : toolList(answers).includes('sheets') ? 'Google Sheets' : 'one shared lead list'
  const books = toolList(answers).includes('accounting') ? 'your accounting tool' : 'the invoice list you already keep'
  const calendar = toolList(answers).includes('calendar') ? 'your calendar' : 'the calendar you already use'

  const catalog = [
    {
      id: 'lead-follow-up',
      area: 'leads',
      title: 'Give every new enquiry a same-day reply',
      opportunity:
        answers.leads === 'whatsapp'
          ? 'Turn every new WhatsApp enquiry into a tracked lead, with an instant acknowledgement and a clear next step.'
          : 'Give every new enquiry one home, a same-day reply, and a follow-up if nobody answers.',
      tag: answers.replySpeed === 'minutes' || answers.replySpeed === 'hour' ? 'Bigger project' : 'Quick win',
      trigger: `A new enquiry arrives in ${inbox}.`,
      steps: [
        `Capture the name, contact, and request into ${list}.`,
        'Send a same-day acknowledgement using a saved reply you approve.',
        'Create a follow-up task if nobody has replied within the window you choose.',
      ],
      result: 'Every new enquiry has an owner, a first reply, and a visible next step.',
      why: `${copyFor(BUSINESS_COPY.leads, answers.leads)} ${copyFor(BUSINESS_COPY.replySpeed, answers.replySpeed)}`,
    },
    {
      id: 'booking-flow',
      area: 'sales',
      title: 'Turn interest into a booked next step',
      opportunity: 'Send an interested buyer a booking link and a confirmation, instead of arranging every next step by message.',
      tag: answers.sales === 'tool' ? 'Bigger project' : 'Quick win',
      trigger: 'Someone is ready to book, buy, or take a call.',
      steps: [
        `Offer times or a checkout step from ${calendar}.`,
        'Send the confirmation and the details they need before the meeting or order.',
        `Write the outcome back to ${list}.`,
      ],
      result: 'The path from interest to a confirmed next step no longer lives only in chat.',
      why: copyFor(BUSINESS_COPY.sales, answers.sales),
    },
    {
      id: 'invoice-chase',
      area: 'ops',
      title: 'Chase unpaid invoices on a schedule',
      opportunity: 'Send invoice reminders automatically, so unpaid work is not left to memory.',
      tag: answers.invoicing === 'auto' ? 'Bigger project' : 'Quick win',
      trigger: `An invoice is issued from ${books}.`,
      steps: [
        'Record the due date in the same place the invoice lives.',
        'Send a polite reminder before and after the due date if it is still unpaid.',
        'Flag anything still open in the weekly admin review.',
      ],
      result: 'Payment follow-up happens on a schedule instead of from memory.',
      why: copyFor(BUSINESS_COPY.invoicing, answers.invoicing),
    },
    {
      id: 'support-answers',
      area: 'customers',
      title: 'Answer repeat questions from an approved reply',
      opportunity: 'Keep the questions customers ask most often next to the inbox, so the reply starts from an answer you already approved.',
      tag: 'Quick win',
      trigger: 'A customer asks a question the team has answered before.',
      steps: [
        'Collect the ten questions that repeat most often.',
        'Write one approved answer for each, in the team’s own words.',
        `Keep those answers next to ${inbox} so the reply starts from the approved version.`,
      ],
      result: 'Customers get a consistent answer, and the team spends less time rewriting it.',
      why: copyFor(BUSINESS_COPY.support, answers.support),
    },
    {
      id: 'weekly-report',
      area: 'reporting',
      title: 'Send the weekly numbers without a scramble',
      opportunity: 'Pull the figures you already track into one short weekly update, instead of rebuilding the report when someone asks.',
      tag: answers.reporting === 'dashboard' ? 'Bigger project' : 'Quick win',
      trigger: 'The week closes, or someone asks for status.',
      steps: [
        `Pull the few figures you already track in ${tools}.`,
        'Drop them into one short update with what changed and what needs a decision.',
        'Send that update to the same people each week.',
      ],
      result: 'Reporting comes from the records you already keep.',
      why: copyFor(BUSINESS_COPY.reporting, answers.reporting),
    },
  ]

  const flags = siteFlags(answers)
  if (flags && !flags.booking) {
    const booking = catalog.find((item) => item.id === 'booking-flow')
    if (booking) {
      booking.opportunity = 'Add a booking link so a ready buyer can pick a time without waiting for a reply.'
      booking.why = `${booking.why} We checked your homepage on ${answers.siteCheck.dateLabel}. No online booking link was found.`
    }
  }
  if (flags && !flags.liveChat && !flags.whatsapp && !flags.contactForm) {
    const follow = catalog.find((item) => item.id === 'lead-follow-up')
    if (follow) {
      follow.opportunity = 'Give a visitor an instant first reply and a place to leave a request, even outside office hours.'
    }
  }

  const rankedAreas = [...businessAreas(answers)].sort((a, b) => a.score - b.score)
  const picked = []
  for (const area of rankedAreas) {
    const match = catalog.find((item) => item.area === area.id)
    if (match) picked.push(match)
    if (picked.length === 3) break
  }
  return picked.map((item, index) => ({
    ...item,
    rank: index + 1,
    oneLiner: `${item.title}: ${item.result}`,
    benefit: item.result,
  }))
}

function personalSetups(answers) {
  const tools = namedTools(answers, 'the tools you already use')
  const day = Array.isArray(answers.day) ? answers.day : []
  const catalog = [
    {
      id: 'inbox-triage',
      title: 'Start the morning from a short email list',
      opportunity: 'Sort new email into reply today, waiting, and later, then draft the first replies for you to edit.',
      when: day.includes('email') || toolList(answers).includes('email'),
      steps: [
        'Create three labels or folders: reply today, waiting, and later.',
        'Each morning, sort only new mail into those three places.',
        'Draft replies for the “today” pile with AI, then edit before sending.',
      ],
      result: 'Email starts from a short list instead of an unsorted inbox.',
    },
    {
      id: 'meeting-tasks',
      title: 'Turn meeting notes into tasks the same day',
      opportunity: 'Leave every meeting with written decisions, owners, and tasks, instead of relying on memory after the call.',
      when: day.includes('meetings') || toolList(answers).includes('calendar'),
      steps: [
        'Keep one notes page per meeting, with decisions and owners.',
        'After the meeting, turn each action into a task in the list you already use.',
        'Send a short recap the same day.',
      ],
      result: 'Meetings end with a written next step instead of a fading memory.',
    },
    {
      id: 'research-writing',
      title: 'Draft from your notes, then edit for accuracy',
      opportunity: 'Use one saved prompt to turn your notes into a first draft, with you checking every fact before it is shared.',
      when: day.includes('research') || day.includes('writing') || day.includes('content') || true,
      steps: [
        'Save one prompt that includes audience, tone, and facts that must stay accurate.',
        'Ask for a first draft from your notes, not from a blank page.',
        'Edit for accuracy before anything is shared.',
      ],
      result: 'Drafts start faster, and the review step stays with you.',
    },
    {
      id: 'admin-batch',
      title: 'Batch admin into one protected slot',
      opportunity: 'Give repeating admin one slot and a checklist, so it stops interrupting the rest of the day.',
      when: day.includes('admin'),
      steps: [
        'List the admin tasks that repeat every week.',
        'Give them one protected slot instead of scattering them through the day.',
        'Use a checklist in the tools you already open.',
      ],
      result: 'Admin stops interrupting the rest of the work.',
    },
  ]

  const preferred = catalog.filter((item) => item.when)
  const picked = (preferred.length >= 3 ? preferred : catalog).slice(0, 3)
  return picked.map((item, index) => ({
    ...item,
    rank: index + 1,
    tag: 'Quick win',
    tools,
    oneLiner: `${item.title}: ${item.result}`,
    benefit: item.result,
  }))
}

function personalStack(answers) {
  const tools = toolList(answers)
  const stack = [
    { name: 'The email or chat app you already use', why: 'Keep communication where people already write to you.' },
    { name: tools.includes('docs') ? 'Your current docs or notes' : 'One notes home', why: 'Give drafts, meeting notes, and prompts a single place to live.' },
    { name: 'One AI assistant for first drafts', why: 'Use it for triage, recaps, and first drafts, with you editing before anything goes out.' },
  ]
  if (tools.includes('calendar') || (Array.isArray(answers.day) && answers.day.includes('meetings'))) {
    stack.push({ name: 'Your calendar plus a task list', why: 'Turn meeting outcomes into dated next steps.' })
  }
  return stack
}

function roadmapFor(path, workflows) {
  if (path === 'business') {
    return [
      {
        phase: 'First 2 weeks',
        items: [
          `Map the current path for “${workflows[0].title}” on one page.`,
          'Write the saved replies, owners, and the definition of done.',
          'Run the first version with a human check before anything is sent automatically.',
        ],
      },
      {
        phase: 'First month',
        items: [
          `Connect the next workflow: “${workflows[1].title}”.`,
          'Retire the duplicate list or chat thread that currently holds the same information.',
          'Review missed items once a week and tighten the handoff.',
        ],
      },
      {
        phase: 'First quarter',
        items: [
          `Add “${workflows[2].title}” once the first two workflows are stable.`,
          'Leave a short operating guide the team can run without a specialist.',
          'Decide whether a larger internal tool is needed only after the simple workflows are in daily use.',
        ],
      },
    ]
  }
  return [
    {
      phase: 'Days 1–3',
      items: ['Choose the one setup that matches the largest part of your day.', 'Write what a good result looks like before opening a new tool.', 'Set up the labels, notes page, or prompt you will reuse.'],
    },
    {
      phase: 'Days 4–8',
      items: ['Use the setup on real work, not sample tasks.', 'Keep a two-line note of what felt clumsy.', 'Edit the prompt or checklist once, then leave it alone for a few days.'],
    },
    {
      phase: 'Days 9–14',
      items: ['Add the second setup only if the first one is holding.', 'Write a short daily routine you can repeat.', 'Decide whether you want a done-for-you setup for the remaining pieces.'],
    },
  ]
}

function pushUnique(list, item) {
  if (item && !list.includes(item)) list.push(item)
}

function businessFindings(answers, areas) {
  const byId = {
    leads: `${copyFor(BUSINESS_COPY.leads, answers.leads)} ${copyFor(BUSINESS_COPY.replySpeed, answers.replySpeed)}`,
    sales: copyFor(BUSINESS_COPY.sales, answers.sales),
    ops: `${copyFor(BUSINESS_COPY.invoicing, answers.invoicing)} ${copyFor(BUSINESS_COPY.hours, answers.hours)}`,
    customers: copyFor(BUSINESS_COPY.support, answers.support),
    reporting: copyFor(BUSINESS_COPY.reporting, answers.reporting),
  }
  return areas.map((area) => ({
    ...area,
    finding: byId[area.id],
  }))
}

function personalFindings(answers, areas) {
  const day = Array.isArray(answers.day) ? answers.day : []
  const byId = {
    inbox: day.includes('email')
      ? 'Email is a regular part of the day, so triage and reply drafts are a direct fit.'
      : 'Email was not named as a main part of the day.',
    meetings: day.includes('meetings')
      ? 'Meetings take regular time, including the notes and follow-up that come after.'
      : 'Meetings were not named as a main part of the day.',
    thinking: day.includes('research') || day.includes('writing') || day.includes('content')
      ? 'Research, writing, or content is a regular part of the day.'
      : 'Research, writing, and content were not named as a main part of the day.',
    admin: day.includes('admin')
      ? `Admin is a regular part of the day. Repetitive work takes ${hoursMeta('personal', answers).hoursLabel} hours a week.`
      : `Admin was not named as a main part of the day. Repetitive work takes ${hoursMeta('personal', answers).hoursLabel} hours a week.`,
    adoption: `${copyFor(PERSONAL_COPY.aiTried, answers.aiTried)} ${copyFor(PERSONAL_COPY.comfort, answers.comfort)}`,
  }
  return areas.map((area) => ({
    ...area,
    finding: byId[area.id],
  }))
}

function fillToThree(list, extras) {
  for (const item of extras) {
    if (list.length >= 3) break
    pushUnique(list, item)
  }
  return list.slice(0, 3)
}

function businessSwot(answers, workflows) {
  const strengths = []
  const weaknesses = []
  const opportunities = []
  const threats = []
  const tools = toolList(answers)
  const flags = siteFlags(answers)
  const checkedOn = answers.siteCheck?.dateLabel

  if (flags?.booking) pushUnique(strengths, `We checked your homepage on ${checkedOn}. Online booking is already on the site.`)
  if (flags?.contactForm || flags?.whatsapp || flags?.liveChat) {
    pushUnique(strengths, `We checked your homepage on ${checkedOn}. A visitor already has a way to start a conversation.`)
  }
  if (answers.leads === 'crm' || tools.includes('crm')) pushUnique(strengths, 'A CRM already holds at least part of the pipeline.')
  if (['minutes', 'hour'].includes(answers.replySpeed)) pushUnique(strengths, copyFor(BUSINESS_COPY.replySpeed, answers.replySpeed))
  if (answers.sales === 'tool') pushUnique(strengths, copyFor(BUSINESS_COPY.sales, answers.sales))
  if (answers.invoicing === 'auto') pushUnique(strengths, copyFor(BUSINESS_COPY.invoicing, answers.invoicing))
  if (answers.support === 'library') pushUnique(strengths, copyFor(BUSINESS_COPY.support, answers.support))
  if (answers.reporting === 'dashboard') pushUnique(strengths, copyFor(BUSINESS_COPY.reporting, answers.reporting))
  if (tools.includes('accounting')) pushUnique(strengths, 'Accounting software is already part of the week.')
  if (tools.includes('sheets')) pushUnique(strengths, 'Google Sheets is already used, so a shared list does not need a new tool.')
  if (answers.hours === 'lt5') pushUnique(strengths, copyFor(BUSINESS_COPY.hours, answers.hours))
  if (answers.teamSize === 'solo' || answers.teamSize === 'small') {
    pushUnique(strengths, copyFor(BUSINESS_COPY.teamSize, answers.teamSize))
  }
  if (answers.goal) pushUnique(strengths, copyFor(BUSINESS_COPY.goal, answers.goal))
  fillToThree(strengths, [
    'You took this audit, which means you are open to changing the current process.',
    tools.length ? toolsSentence(tools) : 'You described how the work is done today, which is enough to map the first change.',
    copyFor(BUSINESS_COPY.industry, answers.industry),
  ])

  if (flags && !flags.contactForm && !flags.whatsapp && !flags.liveChat && !flags.booking) {
    pushUnique(weaknesses, `We checked your homepage on ${checkedOn}. There is no form, chat, WhatsApp, or booking link, so visitors outside office hours have no way to leave a request.`)
  } else if (flags && !flags.booking) {
    pushUnique(weaknesses, `We checked your homepage on ${checkedOn}. No online booking link was found.`)
  }
  if (['email', 'whatsapp', 'mixed', 'form'].includes(answers.leads)) pushUnique(weaknesses, copyFor(BUSINESS_COPY.leads, answers.leads))
  if (['same_day', 'next_day', 'slower'].includes(answers.replySpeed)) pushUnique(weaknesses, copyFor(BUSINESS_COPY.replySpeed, answers.replySpeed))
  if (['chat', 'calendar', 'sheet', 'unclear'].includes(answers.sales)) pushUnique(weaknesses, copyFor(BUSINESS_COPY.sales, answers.sales))
  if (['tool_chase', 'sheet', 'memory'].includes(answers.invoicing)) pushUnique(weaknesses, copyFor(BUSINESS_COPY.invoicing, answers.invoicing))
  if (['repeat', 'adhoc', 'templates'].includes(answers.support)) pushUnique(weaknesses, copyFor(BUSINESS_COPY.support, answers.support))
  if (['sheet', 'scramble', 'rare'].includes(answers.reporting)) pushUnique(weaknesses, copyFor(BUSINESS_COPY.reporting, answers.reporting))
  if (['5to10', '10to20', 'gt20'].includes(answers.hours)) pushUnique(weaknesses, copyFor(BUSINESS_COPY.hours, answers.hours))
  fillToThree(weaknesses, ['Some of the current handoffs still depend on someone remembering the next step.'])

  for (const item of workflows) {
    pushUnique(opportunities, item.opportunity || item.title)
  }
  if (tools.length) pushUnique(opportunities, `${toolsSentence(tools)} The first workflows can start there.`)
  fillToThree(opportunities, ['A written first workflow is enough to stop the same chase repeating each week.'])

  if (['next_day', 'slower'].includes(answers.replySpeed)) pushUnique(threats, 'A slow first reply leaves a new enquiry waiting.')
  if (answers.teamSize === 'solo' || answers.sales === 'unclear' || answers.support === 'repeat') {
    pushUnique(threats, 'If one person holds the reply or the answer, work stops when they are busy.')
  }
  if (['sheet', 'memory'].includes(answers.invoicing) || answers.leads === 'mixed' || answers.leads === 'form') {
    pushUnique(threats, 'Hand-copied details raise the chance of a missed enquiry or a wrong name.')
  }
  if (['10to20', 'gt20'].includes(answers.hours) || answers.goal === 'grow') {
    pushUnique(threats, `${copyFor(BUSINESS_COPY.hours, answers.hours)} More volume would add to that admin.`)
  }
  if (answers.reporting === 'rare' || answers.reporting === 'scramble') {
    pushUnique(threats, 'If numbers appear only when asked, problems stay hidden longer.')
  }
  fillToThree(threats, [
    'Manual handoffs can slip when the week gets busy.',
    copyFor(BUSINESS_COPY.goal, answers.goal),
  ])

  const weakest = weaknesses[0] || 'the manual handoffs you described'
  return {
    note: flags
      ? `Based on your answers and a homepage check on ${checkedOn}. These points are not industry benchmarks.`
      : 'Based on your answers. These points are not industry benchmarks.',
    meaning: `Start with the first recommended workflow. ${weakest}`,
    strengths: strengths.slice(0, 3),
    weaknesses: weaknesses.slice(0, 3),
    opportunities: opportunities.slice(0, 3),
    threats: threats.slice(0, 3),
  }
}

function personalSwot(answers, workflows) {
  const day = Array.isArray(answers.day) ? answers.day : []
  const tools = toolList(answers)
  const strengths = []
  const weaknesses = []
  const opportunities = []
  const threats = []

  if (tools.includes('email') || tools.includes('docs') || tools.includes('calendar') || tools.includes('tasks')) {
    pushUnique(strengths, toolsSentence(tools))
  }
  if (answers.aiTried === 'weekly' || answers.aiTried === 'daily') pushUnique(strengths, copyFor(PERSONAL_COPY.aiTried, answers.aiTried))
  if (answers.comfort === 'high' || answers.comfort === 'medium') pushUnique(strengths, copyFor(PERSONAL_COPY.comfort, answers.comfort))
  if (answers.hours === 'lt2' || answers.hours === '2to5') pushUnique(strengths, copyFor(PERSONAL_COPY.hours, answers.hours))
  if (answers.goal) pushUnique(strengths, copyFor(PERSONAL_COPY.goal, answers.goal))
  fillToThree(strengths, [
    'You took this audit, which means you are open to a clearer daily routine.',
    copyFor(PERSONAL_COPY.role, answers.role),
    listCopy(PERSONAL_COPY.day, day)[0] || 'You named the work that fills the day.',
  ])

  if (day.includes('email')) pushUnique(weaknesses, PERSONAL_COPY.day.email)
  if (day.includes('meetings')) pushUnique(weaknesses, PERSONAL_COPY.day.meetings)
  if (day.includes('admin')) pushUnique(weaknesses, PERSONAL_COPY.day.admin)
  if (['5to10', 'gt10'].includes(answers.hours)) pushUnique(weaknesses, copyFor(PERSONAL_COPY.hours, answers.hours))
  if (answers.aiTried === 'none' || answers.aiTried === 'chat') pushUnique(weaknesses, copyFor(PERSONAL_COPY.aiTried, answers.aiTried))
  if (answers.comfort === 'low') pushUnique(weaknesses, copyFor(PERSONAL_COPY.comfort, answers.comfort))
  fillToThree(weaknesses, ['Some of the day still depends on doing the same steps by hand.'])

  for (const item of workflows) pushUnique(opportunities, item.opportunity || item.title)
  pushUnique(opportunities, 'A short written routine can keep the first setup in daily use.')
  fillToThree(opportunities, ['One setup, used on real work for two weeks, is enough to see what to keep.'])

  if (['5to10', 'gt10'].includes(answers.hours)) pushUnique(threats, 'The same repetitive hours will keep interrupting focused work.')
  if (day.includes('email') && (answers.aiTried === 'none' || answers.aiTried === 'chat')) {
    pushUnique(threats, 'An unsorted inbox makes it easy to rewrite the same replies.')
  }
  if (day.includes('meetings')) pushUnique(threats, 'Without notes becoming tasks, decisions stay in memory.')
  if (answers.comfort === 'low' && answers.goal === 'system') {
    pushUnique(threats, 'A setup you do not want to configure yourself may go unused.')
  }
  fillToThree(threats, [
    'An unwritten routine tends to fade in a busy week.',
    copyFor(PERSONAL_COPY.hours, answers.hours),
  ])

  return {
    note: 'Based on your answers. These points are not productivity benchmarks.',
    meaning: 'What this means for you: pick one setup that matches the largest part of your day, use it on real work for two weeks, and only then add the next one.',
    strengths: strengths.slice(0, 3),
    weaknesses: weaknesses.slice(0, 3),
    opportunities: opportunities.slice(0, 3),
    threats: threats.slice(0, 3),
  }
}

function keyFindingsFor(answers, slips, siteCheck) {
  const findings = []
  if (siteCheck?.ok) {
    const flags = siteCheck.flags || {}
    const date = siteCheck.dateLabel
    if (!flags.contactForm && !flags.whatsapp && !flags.liveChat && !flags.booking) {
      findings.push(`We checked your homepage on ${date}. There is no form, chat, WhatsApp, or booking link, so a visitor outside office hours has no way to leave a request.`)
    } else {
      if (!flags.booking) {
        findings.push(`We checked your homepage on ${date}. No online booking link was found, so a ready buyer still has to wait for a reply.`)
      }
      if (!flags.liveChat && !flags.whatsapp) {
        findings.push(`We checked your homepage on ${date}. No live chat or WhatsApp link was found, so a first reply still waits for someone to see the message.`)
      }
    }
  }
  for (const item of slips) pushUnique(findings, item)
  return findings.slice(0, 3)
}

function executiveSummary(reportBits) {
  const weakest = [...reportBits.areas].sort((a, b) => a.score - b.score)[0]
  const lines = [
    `${reportBits.scoreLabel} from your answers is ${reportBits.overall}/100. ${reportBits.overallMeaning}`,
    `The lowest area on this report is ${weakest.title} at ${weakest.score}/100.`,
    `${reportBits.goalLabel} ${reportBits.timeNote}`,
  ]
  if (reportBits.cost) {
    lines.push(`Using the hourly value you entered, the estimate of doing the same manual admin is ${reportBits.cost.monthlyLabel} a month. ${reportBits.cost.note}`)
  }
  lines.push(`The first recommended move is “${reportBits.workflows[0].title}”.`)
  return lines
}

function processSteps() {
  return [
    { title: 'Discovery call', copy: 'A 30-minute conversation on the bottleneck, the tools already in use, and the first workflow worth changing.' },
    { title: 'Workflow map', copy: 'The current path is written down: trigger, owner, tools, and the point where work waits.' },
    { title: 'Build', copy: 'The first automation or AI setup is built against that map, using the tools you already have where possible.' },
    { title: 'Handover', copy: 'You get the working setup, a short operating guide, and a clear next step if you want more.' },
  ]
}

export function buildReport(answers) {
  const path = answers.path
  const hours = hoursMeta(path, answers)
  const areas = path === 'business' ? businessAreas(answers) : personalAreas(answers)
  const overall = clamp(areas.reduce((sum, area) => sum + area.score, 0) / areas.length)
  const workflows = path === 'business' ? businessWorkflows(answers) : personalSetups(answers)
  const weakest = [...areas].sort((a, b) => a.score - b.score)[0]
  const caseStudy = caseStudyFor(weakest.id, path)
  const formattedAnswers = path === 'business' ? formatBusinessAnswers(answers) : formatPersonalAnswers(answers)
  const findings = path === 'business' ? businessFindings(answers, areas) : personalFindings(answers, areas)
  const goalLabel = path === 'business' ? copyFor(BUSINESS_COPY.goal, answers.goal) : copyFor(PERSONAL_COPY.goal, answers.goal)
  const timeNote =
    path === 'personal'
      ? `${copyFor(PERSONAL_COPY.hours, answers.hours)} Using ${hours.midpoint} as the working figure for that range, that is ${hours.midpoint * 4} hours across 4 weeks. This is your estimate, not a promised saving.`
      : copyFor(BUSINESS_COPY.hours, answers.hours)
  const cost = path === 'business' ? costOfDoingNothing(answers) : null
  const scoreLabel = path === 'business' ? 'Automation Readiness' : 'Personal AI productivity'
  const overallMeaning = meaningFor(overall)
  const swot = path === 'business' ? businessSwot(answers, workflows) : personalSwot(answers, workflows)
  const siteCheck = path === 'business' ? answers.siteCheck || (answers.websiteSkip ? { skipped: true, ok: false, checks: [], note: 'No website was provided, so this report uses your answers only.' } : null) : null
  const slips = path === 'business' ? businessSlips(answers) : personalSlips(answers)
  const keyFindings = keyFindingsFor(answers, slips, siteCheck)
  const plan30 =
    path === 'business'
      ? [
          `Week 1: map “${workflows[0].title}” and write the first reply.`,
          `Week 2–3: run that workflow with a human check before anything is sent automatically.`,
          `Week 4: add “${workflows[1].title}” only after the first one is holding.`,
        ]
      : [
          `Days 1–3: set up “${workflows[0].title}”.`,
          'Days 4–8: use it on real work and note what felt clumsy.',
          `Days 9–14: add “${workflows[1].title}” only if the first setup is holding.`,
        ]

  return {
    path,
    title: path === 'business' ? 'Business automation audit' : 'Personal AI productivity audit',
    scoreLabel,
    overall,
    overallMeaning,
    areas: findings,
    slips,
    keyFindings,
    plan30,
    siteCheck,
    workflows,
    cost,
    hoursLabel: hours.hoursLabel,
    hoursMidpoint: hours.midpoint,
    timeNote,
    stack: path === 'personal' ? personalStack(answers) : null,
    roadmap: roadmapFor(path, workflows),
    process: processSteps(),
    caseStudy: {
      id: caseStudy.id,
      title: caseStudy.title,
      problem: caseStudy.problem,
      href: '/#work',
    },
    answers: formattedAnswers,
    goalLabel,
    company: String(answers.company || '').trim(),
    toolsLabel: toolsSentence(toolList(answers)),
    quickWin: workflows.find((item) => item.tag === 'Quick win') || workflows[0],
    weakestArea: [...findings].sort((a, b) => a.score - b.score)[0],
    swot,
    executiveSummary: executiveSummary({
      scoreLabel,
      overall,
      overallMeaning,
      areas: findings,
      goalLabel,
      timeNote,
      cost,
      workflows,
    }),
    preview: {
      headline: path === 'business' ? `${overall} / 100 Automation Readiness` : `${overall} / 100 Personal AI productivity`,
      slip: keyFindings[0],
      firstWorkflow: workflows[0],
    },
  }
}

export function summarizeReport(report) {
  const lines = [
    report.title,
    report.company ? `Business: ${report.company}` : '',
    `${report.scoreLabel}: ${report.overall}/100. ${report.overallMeaning}`,
    '',
    'Executive summary:',
    ...report.executiveSummary.map((item) => `- ${item}`),
    '',
    'Area breakdown:',
    ...report.areas.map((area) => `- ${area.title}: ${area.score}/100. ${area.finding || area.meaning}`),
    '',
    'SWOT (based on your answers):',
    `Strengths: ${report.swot.strengths.join(' ')}`,
    `Weaknesses: ${report.swot.weaknesses.join(' ')}`,
    `Opportunities: ${report.swot.opportunities.join(' ')}`,
    `Threats: ${report.swot.threats.join(' ')}`,
    report.swot.note,
    '',
    'Key findings:',
    ...((report.keyFindings || report.slips).map((item) => `- ${item}`)),
    report.siteCheck?.summary ? report.siteCheck.summary : '',
    report.siteCheck?.url ? `Website: ${report.siteCheck.finalUrl || report.siteCheck.url}` : '',
    '',
    report.path === 'business' ? 'Recommended workflows:' : 'Recommended setups:',
    ...report.workflows.map((item) => {
      if (report.path === 'business') {
        return `${item.rank}. ${item.title} [${item.tag}]\nTrigger: ${item.trigger}\nSteps: ${item.steps.join(' ')}\nResult: ${item.result}`
      }
      return `${item.rank}. ${item.title}\nSteps: ${item.steps.join(' ')}\nResult: ${item.result}`
    }),
    '',
    report.timeNote,
  ]

  if (report.cost) {
    lines.push('', 'Cost of doing nothing (estimate from your answers):', report.cost.note, `Weekly: ${report.cost.weeklyLabel}`, `Monthly: ${report.cost.monthlyLabel}`, `Yearly: ${report.cost.yearlyLabel}`)
  }

  if (report.stack) {
    lines.push('', 'Recommended personal AI stack:', ...report.stack.map((item) => `- ${item.name}: ${item.why}`))
  }

  lines.push('', 'Roadmap:')
  for (const phase of report.roadmap) {
    lines.push(`${phase.phase}: ${phase.items.join(' ')}`)
  }

  lines.push('', 'How we would do this together:', ...report.process.map((item) => `- ${item.title}: ${item.copy}`))
  lines.push(`Relevant case study: ${report.caseStudy.title}. ${report.caseStudy.problem}`)
  lines.push('', 'Book a 30-minute call: https://calendly.com/rishavmishra1/discovery-call-with-rishav')
  return lines.join('\n')
}

export function scoreAudit(answers) {
  return buildReport(answers)
}
