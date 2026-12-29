export const TOOL_NAMES = {
  email: 'Email',
  whatsapp: 'WhatsApp',
  chat: 'Chat',
  sheets: 'Google Sheets',
  crm: 'CRM',
  calendar: 'Calendar',
  accounting: 'Accounting software',
  forms: 'Website forms',
  pm: 'Project board',
  docs: 'Docs',
  browser: 'Browser',
  tasks: 'Task list',
}

export const BUSINESS_COPY = {
  industry: {
    services: 'This is a professional services business.',
    trade: 'This is a trade, field, or local services business.',
    commerce: 'This is a product, retail, or e-commerce business.',
    agency: 'This is an agency or studio.',
    education: 'This is an education, coaching, or community organisation.',
    other: 'The business does not fit one of the listed types, so the plan stays close to the answers you gave.',
  },
  teamSize: {
    solo: 'You run this work on your own.',
    small: 'The team is 2 to 5 people, so a change can reach everyone quickly.',
    medium: 'The team is 6 to 20 people, so handoffs need a named owner.',
    large: 'More than 20 people are involved, so a written process matters more than memory.',
  },
  leads: {
    crm: 'Most new leads already land in a CRM or pipeline tool.',
    form: 'Most new leads arrive through a website form, then someone copies them across.',
    email: 'Most new leads reach you by email.',
    whatsapp: 'Most new leads reach you through WhatsApp or chat.',
    mixed: 'New leads arrive across the inbox, chat, and notes, with no single list.',
  },
  replySpeed: {
    minutes: 'A new enquiry usually gets a reply within minutes.',
    hour: 'A new enquiry usually gets a reply within an hour.',
    same_day: 'A new enquiry usually gets a reply the same day.',
    next_day: 'A new enquiry usually waits until the next day for a reply.',
    slower: 'A new enquiry can wait longer than a day, or the reply depends on who sees it.',
  },
  sales: {
    tool: 'A booking or CRM tool already keeps the next sales step visible.',
    calendar: 'Someone offers times and updates the calendar by hand.',
    chat: 'Bookings are arranged through back-and-forth messages.',
    sheet: 'A spreadsheet or list is used to track who is where.',
    unclear: 'There is no clear owner or next step after someone shows interest.',
  },
  invoicing: {
    auto: 'Your accounting tool already sends invoices and payment reminders.',
    tool_chase: 'Your accounting tool sends invoices, but payment reminders are still manual.',
    sheet: 'Invoices and payment follow-up live in spreadsheets, documents, or email drafts.',
    memory: 'Invoices and payment follow-up mostly depend on memory or a chat thread.',
  },
  support: {
    library: 'Customer questions already have a help page, macros, or a shared answer library.',
    templates: 'People reuse saved replies when they remember to.',
    repeat: 'The same person answers the same customer questions by hand.',
    adhoc: 'Whoever sees the customer message first is the one who replies.',
  },
  reporting: {
    dashboard: 'A dashboard or tool already shows the main numbers.',
    sheet: 'Someone updates a spreadsheet each week to produce the report.',
    scramble: 'Numbers are pulled together only when someone asks for them.',
    rare: 'Reporting is rare, or the status lives in people’s heads.',
  },
  hours: {
    lt5: 'The team spends under 5 hours a week on manual admin.',
    '5to10': 'The team spends about 5 to 10 hours a week on manual admin.',
    '10to20': 'The team spends about 10 to 20 hours a week on manual admin.',
    gt20: 'The team spends more than 20 hours a week on manual admin.',
  },
  goal: {
    leads: 'Your main goal is to stop losing or delaying leads.',
    time: 'Your main goal is to give the team time back.',
    cash: 'Your main goal is to collect payments with less chasing.',
    customers: 'Your main goal is to answer customers more consistently.',
    grow: 'Your main goal is to grow without adding admin headcount yet.',
  },
}

export const PERSONAL_COPY = {
  role: {
    independent: 'You work as an independent professional or freelancer.',
    employee: 'You are focused on your own output inside a wider team.',
    creator: 'Your work is mainly creating, writing, or research.',
    student: 'You are studying or changing roles.',
    other: 'Your role does not fit one of the listed types, so the plan stays close to the day you described.',
  },
  day: {
    email: 'Email takes a regular part of the day.',
    meetings: 'Meetings take a regular part of the day.',
    research: 'Research takes a regular part of the day.',
    writing: 'Writing takes a regular part of the day.',
    admin: 'Admin takes a regular part of the day.',
    content: 'Content takes a regular part of the day.',
  },
  aiTried: {
    none: 'You have not really started using AI yet.',
    chat: 'You have tried a chatbot now and then.',
    weekly: 'You already use AI most weeks for drafts or research.',
    daily: 'AI is already part of your daily work.',
  },
  comfort: {
    low: 'You want a simple start, with someone doing it with you.',
    medium: 'You can follow a clear setup if the steps are written down.',
    high: 'You are happy to configure the tools yourself.',
  },
  hours: {
    lt2: 'Repetitive work takes less than 2 hours a week.',
    '2to5': 'Repetitive work takes about 2 to 5 hours a week.',
    '5to10': 'Repetitive work takes about 5 to 10 hours a week.',
    gt10: 'Repetitive work takes more than 10 hours a week.',
  },
  goal: {
    time: 'You want time back each week.',
    focus: 'You want to protect focus for the work that matters.',
    quality: 'You want better drafts with less rewriting.',
    system: 'You want a simple daily AI routine you can keep.',
  },
}

export function copyFor(map, id, fallback = '') {
  if (!id) return fallback
  return map[id] || fallback
}

export function listCopy(map, ids) {
  return (Array.isArray(ids) ? ids : [])
    .map((id) => map[id])
    .filter(Boolean)
}

export function toolDisplayName(id) {
  return TOOL_NAMES[id] || id
}

export function toolsSentence(ids) {
  const names = (Array.isArray(ids) ? ids : []).map(toolDisplayName).filter(Boolean)
  if (names.length === 0) return 'No tools were named.'
  if (names.length === 1) return `You already use ${names[0]}.`
  return `You already use ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}.`
}

export function allOptionSentences() {
  const rows = []
  for (const [group, map] of Object.entries(BUSINESS_COPY)) {
    for (const [id, sentence] of Object.entries(map)) rows.push({ path: 'business', group, id, sentence })
  }
  for (const [group, map] of Object.entries(PERSONAL_COPY)) {
    for (const [id, sentence] of Object.entries(map)) rows.push({ path: 'personal', group, id, sentence })
  }
  for (const [id, name] of Object.entries(TOOL_NAMES)) {
    rows.push({ path: 'tools', group: 'tools', id, sentence: name })
  }
  return rows
}
