export const AUDIT_QUESTIONS = [
  {
    id: 'role',
    prompt: 'Which of these best describes you?',
    help: 'This helps tailor the first steps to how you actually work.',
    type: 'single',
    options: [
      { id: 'individual', label: 'Individual or solopreneur' },
      { id: 'owner', label: 'Small business owner' },
      { id: 'founder', label: 'Founder' },
      { id: 'team', label: 'Team lead or operator' },
      { id: 'other', label: 'Something else' },
    ],
  },
  {
    id: 'teamSize',
    prompt: 'How many people are involved in the work?',
    help: 'Include yourself. A rough size is enough.',
    type: 'single',
    options: [
      { id: 'solo', label: 'Just me' },
      { id: 'small', label: '2–5 people' },
      { id: 'medium', label: '6–20 people' },
      { id: 'large', label: 'More than 20 people' },
    ],
  },
  {
    id: 'tools',
    prompt: 'Which tools do you already use?',
    help: 'Select every tool that is part of a normal week.',
    type: 'multi',
    options: [
      { id: 'email', label: 'Email' },
      { id: 'sheets', label: 'Spreadsheets' },
      { id: 'crm', label: 'CRM or pipeline tool' },
      { id: 'calendar', label: 'Calendar' },
      { id: 'docs', label: 'Docs or notes' },
      { id: 'chat', label: 'Chat or messaging' },
      { id: 'accounting', label: 'Invoicing or accounting' },
      { id: 'pm', label: 'Project or task board' },
      { id: 'forms', label: 'Website or forms' },
      { id: 'other', label: 'Other tools' },
    ],
  },
  {
    id: 'task',
    prompt: 'What repetitive task takes the most attention?',
    help: 'Pick the one that feels most expensive in time or dropped balls.',
    type: 'single',
    options: [
      { id: 'inbox', label: 'Inbox, replies, and follow-up' },
      { id: 'data', label: 'Copying data between tools' },
      { id: 'reporting', label: 'Reporting and status updates' },
      { id: 'scheduling', label: 'Scheduling and reminders' },
      { id: 'content', label: 'Drafting content or documents' },
      { id: 'onboarding', label: 'Client or customer onboarding' },
      { id: 'sales', label: 'Sales pipeline and proposals' },
      { id: 'support', label: 'Answering the same questions' },
    ],
  },
  {
    id: 'hours',
    prompt: 'Roughly how many hours a week does that task take?',
    help: 'Use your own estimate. The report will quote this number back to you.',
    type: 'single',
    options: [
      { id: 'lt2', label: 'Less than 2 hours', hoursLabel: 'under 2' },
      { id: '2to5', label: '2–5 hours', hoursLabel: 'about 2–5' },
      { id: '5to10', label: '5–10 hours', hoursLabel: 'about 5–10' },
      { id: 'gt10', label: 'More than 10 hours', hoursLabel: 'more than 10' },
    ],
  },
  {
    id: 'aiTried',
    prompt: 'What have you already tried with AI?',
    help: 'There is no wrong answer. This only changes the suggested first step.',
    type: 'single',
    options: [
      { id: 'none', label: 'I have not really started' },
      { id: 'occasional', label: 'I have tried a chatbot now and then' },
      { id: 'weekly', label: 'I use AI most weeks for drafts or research' },
      { id: 'automations', label: 'I already have a few automations running' },
    ],
  },
  {
    id: 'goal',
    prompt: 'What would a useful result look like?',
    help: 'Choose the outcome that matters most right now.',
    type: 'single',
    options: [
      { id: 'time', label: 'Get time back each week' },
      { id: 'followthrough', label: 'Stop dropping follow-ups and handoffs' },
      { id: 'grow', label: 'Grow without adding headcount yet' },
      { id: 'adopt', label: 'Make AI actually useful in daily work' },
      { id: 'tool', label: 'Get a simple internal tool or assistant in place' },
    ],
  },
]

const OPPORTUNITIES = {
  inbox: {
    id: 'inbox',
    title: 'Inbox and follow-up workflow',
    summary: 'Turn repeat replies, reminders, and next steps into a simple sequence instead of doing them by hand.',
    firstStep:
      'List the five messages you send most often, then draft one reusable reply and one follow-up reminder for each.',
  },
  data: {
    id: 'data',
    title: 'Stop retyping the same information',
    summary: 'Move details from forms, email, and spreadsheets into the next tool automatically, with a check before anything is sent.',
    firstStep:
      'Pick one handoff where you copy the same fields twice, and write down the source, the destination, and the fields that must match.',
  },
  reporting: {
    id: 'reporting',
    title: 'Weekly reporting without the scramble',
    summary: 'Collect the numbers and notes you already keep, then produce a short status update from that same source.',
    firstStep:
      'Choose one recurring update, list the 4–6 facts it always includes, and note where each fact lives today.',
  },
  scheduling: {
    id: 'scheduling',
    title: 'Scheduling and reminder routine',
    summary: 'Let booking, confirmations, and reminders run from the calendar you already use.',
    firstStep:
      'Write the current booking path from first request to confirmed meeting, including every reminder you send by hand.',
  },
  content: {
    id: 'content',
    title: 'Drafting support for documents and content',
    summary: 'Use AI to produce a first draft from your notes, then keep a short review step before anything goes out.',
    firstStep:
      'Take one document you rewrite often and save a prompt that includes audience, tone, and the points that must stay accurate.',
  },
  onboarding: {
    id: 'onboarding',
    title: 'Client onboarding checklist',
    summary: 'Give every new client the same welcome, intake, and next-step sequence so nothing depends on memory.',
    firstStep:
      'Write the steps from “yes” to “work started,” including the files, questions, and messages that usually get chased.',
  },
  sales: {
    id: 'sales',
    title: 'Sales follow-up and proposal flow',
    summary: 'Keep inquiries, next actions, and proposal drafts moving without rebuilding the same notes each time.',
    firstStep:
      'Map one inquiry from first message to proposal, and mark every place the next step currently waits on you.',
  },
  support: {
    id: 'support',
    title: 'Answers for repeat questions',
    summary: 'Capture the questions you answer again and again, then draft approved replies or a small assistant around them.',
    firstStep:
      'Collect ten recent questions, group the repeats, and write a plain answer for the top three.',
  },
  adoption: {
    id: 'adoption',
    title: 'Practical AI setup for daily work',
    summary: 'Choose a few real tasks, set up the prompts and routines around them, and leave a simple guide you can reuse.',
    firstStep:
      'Pick two weekly tasks where a first draft would help, and write what a good result looks like before opening any AI tool.',
  },
  handoff: {
    id: 'handoff',
    title: 'Team handoff and status visibility',
    summary: 'Make ownership, status, and next actions visible so work does not stall between people.',
    firstStep:
      'Name one workflow that crosses two people, and write who owns each step plus the signal that the step is done.',
  },
}

function optionLabel(questionId, value) {
  const question = AUDIT_QUESTIONS.find((item) => item.id === questionId)
  if (!question) return value
  if (Array.isArray(value)) {
    return value
      .map((id) => question.options.find((option) => option.id === id)?.label || id)
      .join(', ')
  }
  return question.options.find((option) => option.id === value)?.label || value
}

function hoursLabel(hoursId) {
  const question = AUDIT_QUESTIONS.find((item) => item.id === 'hours')
  return question?.options.find((option) => option.id === hoursId)?.hoursLabel || 'the hours you entered'
}

function addScore(scores, id, points, reason) {
  if (!scores[id]) scores[id] = { points: 0, reasons: [] }
  scores[id].points += points
  if (reason && !scores[id].reasons.includes(reason)) scores[id].reasons.push(reason)
}

export function formatAnswers(answers) {
  return AUDIT_QUESTIONS.map((question) => ({
    id: question.id,
    prompt: question.prompt,
    value: answers[question.id],
    label: optionLabel(question.id, answers[question.id]),
  }))
}

export function scoreAudit(answers) {
  const scores = {}
  const tools = Array.isArray(answers.tools) ? answers.tools : []
  const hours = hoursLabel(answers.hours)
  const taskLabel = optionLabel('task', answers.task)

  const taskMap = {
    inbox: 'inbox',
    data: 'data',
    reporting: 'reporting',
    scheduling: 'scheduling',
    content: 'content',
    onboarding: 'onboarding',
    sales: 'sales',
    support: 'support',
  }
  const primary = taskMap[answers.task] || 'adoption'
  addScore(scores, primary, 6, `You named “${taskLabel}” as the most repetitive task.`)

  if (tools.includes('email')) addScore(scores, 'inbox', 2, 'Email is already part of the weekly toolkit.')
  if (tools.includes('sheets') || tools.includes('forms')) {
    addScore(scores, 'data', 2, 'Spreadsheets or forms usually mean information is being copied by hand.')
  }
  if (tools.includes('crm')) addScore(scores, 'sales', 2, 'A CRM is already in use, so pipeline follow-up can sit on top of it.')
  if (tools.includes('calendar')) addScore(scores, 'scheduling', 2, 'Calendar work is already happening in a dedicated tool.')
  if (tools.includes('docs')) addScore(scores, 'content', 1, 'Docs and notes are a natural place for draft support.')
  if (tools.includes('chat')) addScore(scores, 'support', 1, 'Chat threads often hide repeat questions.')
  if (tools.includes('pm') || answers.teamSize === 'medium' || answers.teamSize === 'large') {
    addScore(scores, 'handoff', 2, 'More people or a task board usually means handoffs need a clearer owner.')
  }
  if (tools.includes('accounting')) addScore(scores, 'data', 1, 'Invoicing tools often sit beside copied customer details.')

  if (answers.goal === 'time') addScore(scores, primary, 2, 'Your main goal is to get time back each week.')
  if (answers.goal === 'followthrough') {
    addScore(scores, 'inbox', 2, 'You want fewer dropped follow-ups and handoffs.')
    addScore(scores, 'handoff', 2, 'You want fewer dropped follow-ups and handoffs.')
    addScore(scores, 'sales', 1, 'Follow-through often shows up in the sales path.')
  }
  if (answers.goal === 'grow') {
    addScore(scores, 'sales', 2, 'You want to grow without adding headcount yet.')
    addScore(scores, 'onboarding', 1, 'Growth usually increases onboarding and delivery load.')
  }
  if (answers.goal === 'adopt') addScore(scores, 'adoption', 4, 'You want AI to become useful in daily work.')
  if (answers.goal === 'tool') {
    addScore(scores, 'support', 2, 'You want a simple internal tool or assistant.')
    addScore(scores, 'adoption', 1, 'A useful assistant still needs a daily routine around it.')
  }

  if (answers.aiTried === 'none' || answers.aiTried === 'occasional') {
    addScore(scores, 'adoption', 2, 'AI is still early, so a practical daily setup is a sensible companion step.')
  }
  if (answers.aiTried === 'weekly') addScore(scores, 'content', 1, 'You already use AI for drafts, so that habit can be made more consistent.')
  if (answers.aiTried === 'automations') {
    addScore(scores, 'data', 1, 'Existing automations are a base for connecting the remaining manual hops.')
  }

  if (answers.role === 'individual' || answers.teamSize === 'solo') {
    addScore(scores, 'adoption', 1, 'Solo work benefits from a personal AI routine before a larger system.')
  }
  if (answers.role === 'owner' || answers.role === 'founder') {
    addScore(scores, 'onboarding', 1, 'Owners and founders often feel the cost of inconsistent client delivery.')
  }

  const ranked = Object.entries(scores)
    .map(([id, value]) => ({ id, ...value, ...OPPORTUNITIES[id] }))
    .sort((a, b) => b.points - a.points || a.title.localeCompare(b.title))

  const fallback = ['adoption', 'inbox', 'data', 'handoff']
  for (const id of fallback) {
    if (ranked.length >= 3) break
    if (!ranked.find((item) => item.id === id)) {
      ranked.push({
        id,
        points: 0,
        reasons: ['This is a common next place to look after the task you named.'],
        ...OPPORTUNITIES[id],
      })
    }
  }

  const top = ranked.slice(0, 3).map((item, index) => {
    const firstStep =
      answers.aiTried === 'none' && item.id !== 'adoption'
        ? `${item.firstStep} Keep the first version manual and small before adding any automation.`
        : item.firstStep

    return {
      rank: index + 1,
      id: item.id,
      title: item.title,
      summary: item.summary,
      explanation: `${item.reasons[0] || item.summary} You said this kind of work takes ${hours} hours a week.`,
      firstStep,
      reasons: item.reasons,
    }
  })

  return {
    hoursLabel: hours,
    taskLabel,
    answers: formatAnswers(answers),
    opportunities: top,
  }
}

export function summarizeReport(report) {
  return report.opportunities
    .map((item) => `${item.rank}. ${item.title}: ${item.firstStep}`)
    .join('\n')
}

export function isAuditComplete(answers) {
  return AUDIT_QUESTIONS.every((question) => {
    const value = answers[question.id]
    if (question.type === 'multi') return Array.isArray(value) && value.length > 0
    return Boolean(value)
  })
}
