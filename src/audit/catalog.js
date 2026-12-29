import dental from './playbooks/dental.json' with { type: 'json' }
import lawAccounting from './playbooks/law-accounting.json' with { type: 'json' }
import agency from './playbooks/agency.json' with { type: 'json' }
import realEstate from './playbooks/real-estate.json' with { type: 'json' }
import homeServices from './playbooks/home-services.json' with { type: 'json' }
import ecommerce from './playbooks/ecommerce.json' with { type: 'json' }
import coaches from './playbooks/coaches.json' with { type: 'json' }
import other from './playbooks/other.json' with { type: 'json' }
import personal from './playbooks/personal.json' with { type: 'json' }

export const AREAS = dental.areas
export const PERSONAL_AREAS = personal.areas

export const INDUSTRIES = [dental, lawAccounting, agency, realEstate, homeServices, ecommerce, coaches, other]

export const PLAYBOOKS = Object.fromEntries([...INDUSTRIES, personal].map((item) => [item.id, item]))

export const PATH_QUESTION = {
  id: 'path',
  prompt: 'What should this audit focus on?',
  help: 'Pick the path that matches the work you want to improve.',
  type: 'single',
  options: [
    { id: 'personal', label: 'Personal / my own work', detail: 'Email, meetings, writing, research, and daily admin' },
    { id: 'business', label: 'My business / team', detail: 'The whole business, across seven operating areas' },
  ],
}

export const INDUSTRY_QUESTION = {
  id: 'industry',
  prompt: 'Which of these is closest to your business?',
  help: 'A near match is enough. The questions that follow use that industry’s language.',
  type: 'single',
  options: INDUSTRIES.map((item) => ({ id: item.id, label: item.pickerLabel })),
}

export const WEBSITE_QUESTION = {
  id: 'website',
  prompt: 'What is the business website?',
  help: 'Optional. If you share a URL, we check the homepage and a few key pages while you continue.',
  type: 'website',
}

export const BUSINESS_CORE_IDS = ['teamSize', 'admin']
export const BUSINESS_DEEP_IDS = ['volume', 'tools', 'goal']
export const PERSONAL_CORE_IDS = ['hours']
export const PERSONAL_DEEP_IDS = ['role', 'ecosystem', 'goal']

export const BUSINESS_CONTEXT = [
  {
    id: 'teamSize',
    prompt: 'How big is your team, including you?',
    help: 'This only changes the wording. It does not change the score.',
    type: 'single',
    options: [
      { id: 'solo', label: 'Just me' },
      { id: 'small', label: '2–5 people' },
      { id: 'medium', label: '6–15 people' },
      { id: 'large', label: '16–50 people' },
      { id: 'xlarge', label: 'More than 50 people' },
    ],
  },
  {
    id: 'volume',
    prompt: 'How many customers or jobs do you serve, and what is one worth?',
    help: 'The monthly count is a tap. The value of one customer is optional and uses your own currency.',
    type: 'volume',
    options: [
      { id: 'lt10', label: 'Under 10 a month' },
      { id: '10to30', label: '10–30 a month' },
      { id: '31to100', label: '31–100 a month' },
      { id: '101to300', label: '101–300 a month' },
      { id: 'gt300', label: 'More than 300 a month' },
    ],
  },
  {
    id: 'tools',
    prompt: 'Which tools does the business use most today?',
    help: 'Select every tool that is part of a normal week.',
    type: 'multi',
    options: [
      { id: 'google', label: 'Google Workspace' },
      { id: 'microsoft', label: 'Microsoft 365' },
      { id: 'hubspot', label: 'HubSpot' },
      { id: 'salesforce', label: 'Salesforce' },
      { id: 'sheets', label: 'Google Sheets or Excel' },
      { id: 'whatsapp', label: 'WhatsApp or Telegram' },
      { id: 'books', label: 'QuickBooks or Xero' },
      { id: 'payments', label: 'Stripe or online payments' },
      { id: 'industry', label: 'Industry-specific software' },
      { id: 'email', label: 'Mostly email and phone' },
    ],
  },
  {
    id: 'admin',
    prompt: 'How much manual admin does the team carry?',
    help: 'Hours are a tap. The hourly value is optional and uses your own number.',
    type: 'admin',
    options: [
      { id: 'lt5', label: 'Under 5 hours a week', midpoint: 2.5, hoursLabel: 'under 5' },
      { id: '5to10', label: '5–10 hours a week', midpoint: 7.5, hoursLabel: 'about 5–10' },
      { id: '10to20', label: '10–20 hours a week', midpoint: 15, hoursLabel: 'about 10–20' },
      { id: '20to40', label: '20–40 hours a week', midpoint: 30, hoursLabel: 'about 20–40' },
      { id: 'gt40', label: 'More than 40 hours a week', midpoint: 45, hoursLabel: 'more than 40' },
    ],
  },
  {
    id: 'goal',
    prompt: 'What is your main goal for the next 6 months?',
    help: 'This boosts the automations that match what you want most.',
    type: 'single',
    options: [
      { id: 'enquiries', label: 'Get more qualified enquiries', areas: ['marketing'] },
      { id: 'convert', label: 'Convert more existing enquiries', areas: ['sales'] },
      { id: 'time', label: 'Give the owner and team time back', areas: ['delivery', 'team', 'systems'] },
      { id: 'paid', label: 'Get paid faster and tidy the finances', areas: ['money'] },
      { id: 'repeat', label: 'Increase repeat business and referrals', areas: ['service'] },
      { id: 'scale', label: 'Grow without adding headcount yet', areas: ['team', 'systems'] },
    ],
  },
]

export const TOOL_LABELS = Object.fromEntries(
  [...BUSINESS_CONTEXT.find((item) => item.id === 'tools').options, ...personal.context.find((item) => item.id === 'ecosystem').options].map((item) => [
    item.id,
    item.label,
  ]),
)

export function playbookFor(answers) {
  if (answers.path === 'personal') return PLAYBOOKS.personal
  return PLAYBOOKS[answers.industry] || PLAYBOOKS.other
}

export function scoredQuestions(playbook, { core } = {}) {
  return playbook.questions
    .filter((question) => (core === true ? question.core : core === false ? !question.core : true))
    .map((question) => ({
      ...question,
      type: 'single',
      help: 'Tap the answer that is closest to a normal week.',
    }))
}

export function contextQuestions(playbook, ids) {
  const source = playbook.id === 'personal' ? playbook.context : BUSINESS_CONTEXT
  return ids.map((id) => source.find((item) => item.id === id)).filter(Boolean)
}
