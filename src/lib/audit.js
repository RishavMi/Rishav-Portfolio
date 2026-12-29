import {
  AREAS,
  BUSINESS_CONTEXT,
  BUSINESS_CORE_IDS,
  BUSINESS_DEEP_IDS,
  INDUSTRY_QUESTION,
  PATH_QUESTION,
  PERSONAL_AREAS,
  PERSONAL_CORE_IDS,
  PERSONAL_DEEP_IDS,
  TOOL_LABELS,
  WEBSITE_QUESTION,
  contextQuestions,
  playbookFor,
  scoredQuestions,
} from '../audit/catalog.js'

export { PATH_QUESTION, INDUSTRY_QUESTION, WEBSITE_QUESTION, BUSINESS_CONTEXT }

const GOAL_AREAS = Object.fromEntries(BUSINESS_CONTEXT.find((item) => item.id === 'goal').options.map((item) => [item.id, item.areas]))
const PERSONAL_GOAL_AREAS = {
  inbox: ['inbox', 'meetings'],
  write: ['writing'],
  research: ['research', 'learning'],
  admin: ['admin'],
  workflows: ['systems'],
}

function clamp(value) {
  return Math.max(0, Math.min(100, Math.round(value)))
}

function list(value) {
  return Array.isArray(value) ? value : []
}

function money(answers, amount) {
  const currency = String(answers.currency || '').trim()
  const formatted = Number(amount).toLocaleString('en-US', { maximumFractionDigits: 0 })
  return currency ? `${currency} ${formatted}` : formatted
}

function toolNames(answers) {
  const ids = answers.path === 'personal' ? list(answers.ecosystem) : list(answers.tools)
  return ids.map((id) => TOOL_LABELS[id] || id).filter(Boolean)
}

function toolsLead(answers) {
  const names = toolNames(answers)
  if (names.length === 0) return 'Start with the tools you already open every day.'
  if (names.length === 1) return `Start in ${names[0]}, which you already use.`
  return `Start in ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}, which you already use.`
}

function buildHow(automation, answers) {
  const names = toolNames(answers)
  const stack = names.length ? names.join(' and ') : 'the tools you already use'
  const needsAi = /openai/i.test(automation.tools || '')
  return needsAi
    ? `Built with Make.com connecting ${stack}, using OpenAI only where a draft needs AI.`
    : `Built with Make.com connecting ${stack}.`
}

function questionScore(playbook, answers, questionId) {
  const question = playbook.questions.find((item) => item.id === questionId)
  const selected = answers.scores?.[questionId]
  const option = question?.options.find((item) => item.id === selected)
  return option ? option.score : null
}

function selectedOption(playbook, answers, questionId) {
  const question = playbook.questions.find((item) => item.id === questionId)
  return question?.options.find((item) => item.id === answers.scores?.[questionId]) || null
}

function matchesCondition(playbook, answers, condition) {
  const score = questionScore(playbook, answers, condition.question)
  if (score == null) return false
  if (condition.op === '<=') return score <= condition.value
  if (condition.op === '>=') return score >= condition.value
  if (condition.op === '<') return score < condition.value
  if (condition.op === '>') return score > condition.value
  return score === condition.value
}

function matchesRule(playbook, answers, when) {
  if (!when?.conditions?.length) return false
  let result = matchesCondition(playbook, answers, when.conditions[0])
  when.conditions.slice(1).forEach((condition, index) => {
    const next = matchesCondition(playbook, answers, condition)
    result = when.joins[index] === 'OR' ? result || next : result && next
  })
  return result
}

function areaPick(playbook, answers, areaId) {
  const questions = playbook.questions.filter((item) => item.area === areaId)
  return questions
    .map((question) => ({ question, option: selectedOption(playbook, answers, question.id) }))
    .filter((item) => item.option)
    .sort((a, b) => (a.option?.score ?? 3) - (b.option?.score ?? 3))[0]
}

function areaScores(playbook, answers) {
  return playbook.areas.map((area) => {
    const questions = playbook.questions.filter((item) => item.area === area.id)
    const answered = questions.filter((question) => questionScore(playbook, answers, question.id) != null)
    const points = answered.reduce((sum, question) => sum + questionScore(playbook, answers, question.id), 0)
    const maxPoints = Math.max(answered.length, 1) * 3
    const score = clamp((points / maxPoints) * 100)
    const pick = areaPick(playbook, answers, area.id)
    return {
      ...area,
      score,
      band: score <= 33 ? 'High friction' : score <= 66 ? 'Partial' : 'Strong',
      note: pick?.option?.note || '',
      finding: pick?.option?.finding || '',
      meaning: pick?.option?.finding || '',
    }
  })
}

function hoursMeta(playbook, answers) {
  if (answers.path === 'personal') {
    const option = playbook.context.find((item) => item.id === 'hours').options.find((item) => item.id === answers.hours)
    return option || { midpoint: 0, hoursLabel: 'the hours you entered', label: '' }
  }
  const option = BUSINESS_CONTEXT.find((item) => item.id === 'admin').options.find((item) => item.id === answers.hours)
  return option || { midpoint: 0, hoursLabel: 'the hours you entered', label: '' }
}

function costOfDoingNothing(answers, playbook) {
  if (answers.path !== 'business' || answers.skipHourlyValue) return null
  const hourly = Number(String(answers.hourlyValue || '').replace(/,/g, ''))
  if (!Number.isFinite(hourly) || hourly <= 0) return null
  const hours = hoursMeta(playbook, answers)
  const weekly = hours.midpoint * hourly
  const monthly = weekly * 4
  return {
    hourly,
    weeklyHours: hours.midpoint,
    hoursLabel: hours.hoursLabel,
    weeklyLabel: money(answers, weekly),
    monthlyLabel: money(answers, monthly),
    yearlyLabel: money(answers, monthly * 12),
    note: `You reported ${hours.hoursLabel} hours a week of manual admin. Using ${hours.midpoint} as the working figure for that range, and the hourly value you entered (${money(answers, hourly)}), the estimate is ${money(answers, weekly)} a week. Monthly uses 4 weeks. This is your estimate, not a promised saving.`,
  }
}

function triggerMatches(playbook, answers, automation) {
  if (!automation.triggers.length) return false
  return automation.triggers.some((condition) => matchesCondition(playbook, answers, condition))
}

function rankAutomations(playbook, answers, areas) {
  const areaById = Object.fromEntries(areas.map((item) => [item.id, item]))
  const goalAreas = answers.path === 'personal' ? PERSONAL_GOAL_AREAS[answers.goal] || [] : GOAL_AREAS[answers.goal] || []
  const scored = playbook.automations.map((automation) => {
    const area = areaById[automation.area]
    let impact = automation.impact || 4
    if (goalAreas.includes(automation.area) || (area && area.score <= 33)) impact += 1
    if (answers.customers === 'gt300' || answers.customers === '101to300') impact += automation.area === 'marketing' || automation.area === 'sales' ? 0.2 : 0
    const ease = automation.ease || 3
    return {
      ...automation,
      impact,
      ease,
      rankScore: impact * ease,
      matched: triggerMatches(playbook, answers, automation),
      toolsLead: toolsLead(answers),
      howBuilt: buildHow(automation, answers),
      oneLiner: `${automation.trigger} → ${automation.result}`,
      benefit: automation.benefit,
    }
  })

  const pool = scored.filter((item) => item.matched).sort((a, b) => b.rankScore - a.rankScore || Number(b.tag === 'Quick win') - Number(a.tag === 'Quick win'))
  const fallback = [...scored].sort((a, b) => (areaById[a.area]?.score || 0) - (areaById[b.area]?.score || 0) || b.rankScore - a.rankScore)
  const picked = []
  const used = new Set()
  for (const item of [...pool, ...fallback]) {
    if (used.has(item.area)) continue
    picked.push(item)
    used.add(item.area)
    if (picked.length === 3) break
  }

  const quick = picked.filter((item) => item.tag === 'Quick win')
  if (quick.length === 0) {
    const replacement = pool.find((item) => item.tag === 'Quick win' && !used.has(item.area)) || fallback.find((item) => item.tag === 'Quick win' && !picked.some((pickedItem) => pickedItem.area === item.area))
    if (replacement && picked.length === 3) {
      const biggerIndex = picked.findIndex((item) => item.tag !== 'Quick win')
      if (biggerIndex >= 0) picked[biggerIndex] = replacement
    }
  }

  return picked.slice(0, 3).map((item, index) => ({ ...item, rank: index + 1 }))
}

function pushUnique(list, item) {
  if (item && !list.includes(item)) list.push(item)
}

function fillQuadrant(list, extras) {
  for (const item of extras) {
    if (list.length >= 2) break
    pushUnique(list, item)
  }
  return list.slice(0, 3)
}

function websiteSwot(siteCheck) {
  const strengths = []
  const weaknesses = []
  if (!siteCheck?.ok) return { strengths, weaknesses }
  const flags = siteCheck.flags || {}
  const date = siteCheck.dateLabel
  if (flags.booking) strengths.push(`We checked the site on ${date}. Online booking is already linked.`)
  if (flags.contactForm || flags.whatsapp || flags.liveChat) {
    strengths.push(`We checked the site on ${date}. A visitor already has a way to start a conversation.`)
  }
  for (const issue of siteCheck.topIssues || siteCheck.issues || []) {
    weaknesses.push(issue.text)
  }
  return { strengths, weaknesses }
}

function buildSwot(playbook, answers, areas, workflows, siteCheck) {
  const buckets = { strength: [], weakness: [], opportunity: [], threat: [] }
  for (const rule of playbook.swot || []) {
    if (matchesRule(playbook, answers, rule.when)) pushUnique(buckets[rule.quadrant], rule.text)
  }
  const site = websiteSwot(siteCheck)
  site.strengths.forEach((item) => pushUnique(buckets.strength, item))
  site.weaknesses.forEach((item) => pushUnique(buckets.weakness, item))

  const strongest = [...areas].sort((a, b) => b.score - a.score)[0]
  const weakest = [...areas].sort((a, b) => a.score - b.score)
  const uniqueStrongest = areas.filter((area) => area.score === strongest.score).length === 1
  fillQuadrant(buckets.strength, [
    uniqueStrongest
      ? strongest.finding || toolsLead(answers)
      : toolsLead(answers),
    [...areas].sort((a, b) => b.score - a.score)[1]?.finding || toolsLead(answers),
  ])
  fillQuadrant(
    buckets.weakness,
    weakest.slice(0, 2).map((area) => area.finding),
  )
  fillQuadrant(
    buckets.opportunity,
    workflows.map((item) => item.benefit),
  )
  fillQuadrant(buckets.threat, [
    weakest[0]?.finding,
    weakest[1]?.finding,
  ])

  return {
    note:
      siteCheck?.ok
        ? `Based on your answers and a website check on ${siteCheck.dateLabel}. These points are not industry benchmarks.`
        : 'Based on your answers. These points are not industry benchmarks.',
    strengths: buckets.strength.slice(0, 3),
    weaknesses: buckets.weakness.slice(0, 3),
    opportunities: buckets.opportunity.slice(0, 3),
    threats: buckets.threat.slice(0, 3),
  }
}

function keyFindings(areas, siteCheck) {
  const areaFindings = [...areas]
    .sort((a, b) => a.score - b.score)
    .map((area) => area.finding)
    .filter(Boolean)
  const siteIssue = siteCheck?.topIssues?.[0]?.text || siteCheck?.issues?.[0]?.text
  if (siteIssue) return [siteIssue, ...areaFindings].slice(0, 3)
  return areaFindings.slice(0, 3)
}

function labelForContext(question, answers) {
  if (!question) return ''
  if (question.type === 'multi') {
    return list(answers[question.id])
      .map((id) => question.options.find((option) => option.id === id)?.label || id)
      .join(', ')
  }
  if (question.type === 'volume') {
    const count = question.options.find((option) => option.id === answers.customers)?.label || ''
    if (answers.skipCustomerValue || !String(answers.customerValue || '').trim()) return count
    return `${count}. One customer is worth ${money(answers, answers.customerValue)}.`
  }
  if (question.type === 'admin') {
    const hours = question.options.find((option) => option.id === answers.hours)?.label || ''
    if (answers.skipHourlyValue || !String(answers.hourlyValue || '').trim()) return hours
    return `${hours}. Hourly value ${money(answers, answers.hourlyValue)}.`
  }
  return question.options.find((option) => option.id === answers[question.id])?.label || answers[question.id] || ''
}

export function questionsFor(answers) {
  const playbook = playbookFor(answers)
  if (answers.path === 'business') {
    return [
      PATH_QUESTION,
      INDUSTRY_QUESTION,
      WEBSITE_QUESTION,
      ...contextQuestions(playbook, BUSINESS_CORE_IDS),
      ...scoredQuestions(playbook, { core: true }),
    ]
  }
  if (answers.path === 'personal') {
    return [PATH_QUESTION, ...contextQuestions(playbook, PERSONAL_CORE_IDS), ...scoredQuestions(playbook, { core: true })]
  }
  return [PATH_QUESTION]
}

export function deepQuestionsFor(answers) {
  const playbook = playbookFor(answers)
  if (answers.path === 'business') {
    return [...contextQuestions(playbook, BUSINESS_DEEP_IDS), ...scoredQuestions(playbook, { core: false })]
  }
  if (answers.path === 'personal') {
    return [...contextQuestions(playbook, PERSONAL_DEEP_IDS), ...scoredQuestions(playbook, { core: false })]
  }
  return []
}

export function emptyAnswers() {
  return {
    path: '',
    industry: '',
    website: '',
    websiteSkip: false,
    siteCheck: null,
    teamSize: '',
    customers: '',
    customerValue: '',
    skipCustomerValue: false,
    tools: [],
    hours: '',
    hourlyValue: '',
    currency: '',
    skipHourlyValue: false,
    goal: '',
    role: '',
    ecosystem: [],
    scores: {},
    company: '',
    deepAudit: false,
  }
}

export function isQuestionAnswered(question, answers) {
  if (!question) return false
  if (question.type === 'multi') return list(answers[question.id]).length > 0
  if (question.type === 'website') return Boolean(answers.websiteSkip || String(answers.website || '').trim())
  if (question.type === 'volume') return Boolean(answers.customers)
  if (question.type === 'admin') return Boolean(answers.hours)
  if (question.id?.startsWith('Q') || question.id?.startsWith('PQ')) return Boolean(answers.scores?.[question.id])
  return Boolean(answers[question.id])
}

export function isAuditComplete(answers) {
  if (!answers.path) return false
  if (answers.path === 'business' && !answers.industry) return false
  return questionsFor(answers).every((question) => isQuestionAnswered(question, answers))
}

export function isDeepAuditComplete(answers) {
  if (!isAuditComplete(answers)) return false
  return deepQuestionsFor(answers).every((question) => isQuestionAnswered(question, answers))
}

function formatQuestionAnswer(question, answers, playbook) {
  if (question.id?.startsWith('Q') || question.id?.startsWith('PQ')) {
    const option = selectedOption(playbook, answers, question.id)
    return { id: question.id, prompt: question.prompt, value: answers.scores?.[question.id], label: option?.label || '' }
  }
  if (question.type === 'website') {
    return {
      id: 'website',
      prompt: question.prompt,
      value: answers.websiteSkip ? '' : answers.website,
      label: answers.websiteSkip ? 'No website was provided.' : String(answers.website || '').trim(),
    }
  }
  if (question.id === 'path') {
    return { id: 'path', prompt: question.prompt, value: answers.path, label: PATH_QUESTION.options.find((item) => item.id === answers.path)?.label || '' }
  }
  return { id: question.id, prompt: question.prompt, value: answers[question.id], label: labelForContext(question, answers) }
}

function formatAnswers(answers, playbook) {
  const core = questionsFor(answers).map((question) => formatQuestionAnswer(question, answers, playbook))
  const deep = deepQuestionsFor(answers)
    .filter((question) => isQuestionAnswered(question, answers))
    .map((question) => formatQuestionAnswer(question, answers, playbook))
  return [...core, ...deep]
}

export function buildReport(answers) {
  const playbook = playbookFor(answers)
  const areas = areaScores(playbook, answers)
  const overall = clamp(areas.reduce((sum, area) => sum + area.score, 0) / areas.length)
  const workflows = rankAutomations(playbook, answers, areas)
  const siteCheck =
    answers.path === 'business'
      ? answers.siteCheck || (answers.websiteSkip ? { skipped: true, ok: false, checks: [], note: 'No website was provided, so this report uses your answers only.' } : null)
      : null
  const findings = keyFindings(areas, siteCheck)
  const cost = costOfDoingNothing(answers, playbook)
  const hours = hoursMeta(playbook, answers)
  const swot = buildSwot(playbook, answers, areas, workflows, siteCheck)
  const scoreLabel = answers.path === 'business' ? 'AI & Automation Readiness' : 'Personal AI productivity'
  const overallMeaning =
    overall <= 33
      ? 'Across the seven areas, a lot of the work still depends on manual effort.'
      : overall <= 66
        ? 'Across the seven areas, some systems exist and several handoffs are still manual.'
        : 'Across the seven areas, more of the work already looks repeatable.'
  const plan30 =
    answers.path === 'business'
      ? [
          `Days 1–10: put “${workflows[0].title}” in place with a human check before anything is sent automatically.`,
          `Days 11–20: add “${workflows[1].title}” only after the first one is holding.`,
          `Days 21–30: add “${workflows[2].title}” and write down who owns each step.`,
        ]
      : [
          `Days 1–10: set up “${workflows[0].title}” and use it on real work.`,
          `Days 11–20: add “${workflows[1].title}” if the first setup is holding.`,
          `Days 21–30: add “${workflows[2].title}” and keep only what you still use.`,
        ]
  const customerNote =
    answers.path === 'business' && !answers.skipCustomerValue && String(answers.customerValue || '').trim()
      ? `You said one customer or job is worth ${money(answers, answers.customerValue)}.`
      : ''
  const timeNote =
    answers.path === 'personal'
      ? `You reported ${hours.hoursLabel} hours a week of repetitive digital admin.`
      : `You reported ${hours.hoursLabel} hours a week of manual admin.`

  return {
    path: answers.path,
    deepAudit: Boolean(answers.deepAudit) || isDeepAuditComplete(answers),
    industry: playbook.id,
    industryTitle: playbook.title,
    hook: playbook.hook,
    title: answers.path === 'business' ? 'Business automation audit' : 'Personal AI productivity audit',
    scoreLabel,
    overall,
    overallMeaning,
    areas,
    keyFindings: findings,
    slips: findings,
    workflows,
    cost,
    hoursLabel: hours.hoursLabel,
    timeNote,
    customerNote,
    plan30,
    siteCheck,
    websitePriorities: playbook.websiteChecks || [],
    answers: formatAnswers(answers, playbook),
    company: String(answers.company || '').trim(),
    website: answers.path === 'business' && !answers.websiteSkip ? String(answers.website || '').trim() : '',
    websiteSkip: answers.path !== 'business' || Boolean(answers.websiteSkip) || !String(answers.website || '').trim(),
    toolsLabel: toolsLead(answers),
    quickWin: workflows.find((item) => item.tag === 'Quick win') || workflows[0],
    weakestArea: [...areas].sort((a, b) => a.score - b.score)[0],
    swot,
    executiveSummary: [
      playbook.hook,
      `${scoreLabel} from your answers is ${overall}/100. ${overallMeaning}`,
      findings[0],
      cost ? cost.note : timeNote,
      customerNote,
      `The first recommended move is “${workflows[0].title}”.`,
    ].filter(Boolean),
    preview: {
      headline: `${overall} / 100 ${scoreLabel}`,
      slip: findings[0],
      firstWorkflow: workflows[0],
    },
    cta: {
      label: 'Book a free 30-minute Automation Roadmap Call with Rishav',
      href: 'https://calendly.com/rishavmishra1/discovery-call-with-rishav',
      email: 'rishavmishra1@gmail.com',
    },
  }
}

export function summarizeReport(report) {
  const lines = [
    report.title,
    report.deepAudit ? 'Deep audit completed.' : '',
    report.company ? `Business: ${report.company}` : 'Business: not provided',
    report.website ? `Website: ${report.website}` : 'Website: not provided',
    report.industryTitle ? `Industry: ${report.industryTitle}` : '',
    `${report.scoreLabel}: ${report.overall}/100. ${report.overallMeaning}`,
    report.hook,
    '',
    'Seven-area scores:',
    ...report.areas.map((area) => `- ${area.title}: ${area.score}/100 (${area.band})`),
    '',
    'Key findings:',
    ...report.keyFindings.map((item) => `- ${item}`),
    '',
    'SWOT:',
    `Strengths: ${report.swot.strengths.join(' ')}`,
    `Weaknesses: ${report.swot.weaknesses.join(' ')}`,
    `Opportunities: ${report.swot.opportunities.join(' ')}`,
    `Threats: ${report.swot.threats.join(' ')}`,
    '',
    'Top automations:',
    ...report.workflows.map((item) => `${item.rank}. ${item.title} [${item.tag}] ${item.oneLiner} ${item.benefit}`),
  ]
  if (report.cost) lines.push('', report.cost.note, `Weekly: ${report.cost.weeklyLabel}`, `Monthly: ${report.cost.monthlyLabel}`)
  if (report.siteCheck?.summary) lines.push('', report.siteCheck.summary)
  if (report.siteCheck?.url) lines.push(`Website: ${report.siteCheck.finalUrl || report.siteCheck.url}`)
  lines.push('', '30-day plan:', ...report.plan30.map((item) => `- ${item}`))
  lines.push('', `${report.cta.label}: ${report.cta.href}`, `Email: ${report.cta.email}`)
  return lines.filter((line) => line !== '').join('\n')
}

export function scoreAudit(answers) {
  return buildReport(answers)
}

export { AREAS, PERSONAL_AREAS }
