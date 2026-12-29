import fs from 'node:fs'
import path from 'node:path'

const dir = new URL('../src/audit/playbooks', import.meta.url).pathname

const DENTAL = {
  Q1: {
    0: {
      finding: 'New patients can only book by phone during clinic hours, so after-hours and mobile-first patients are lost.',
      note: 'Phone-only booking in hours',
    },
    1: {
      finding: 'Website enquiries wait for a manual callback, so many people drop off before a first visit is booked.',
      note: 'Form, then manual callback',
    },
    2: {
      finding: 'Online booking requests still need staff to confirm them, so the front desk keeps a manual queue.',
      note: 'Booking requests confirmed by hand',
    },
    3: {
      finding: 'Live online booking already syncs to the clinic calendar, so first visits can be booked without a phone call.',
      note: 'Live booking on the calendar',
    },
  },
  Q2: {
    0: {
      finding: 'Marketing channels are judged only by asking patients now and then, so spend cannot be tied to booked visits.',
      note: 'Channels judged by asking',
    },
    1: {
      finding: 'The clinic tracks website enquiries but not completed visits, so it cannot see which sources actually show up.',
      note: 'Enquiries tracked, visits not',
    },
    2: {
      finding: 'Referral source is logged by hand, so the picture depends on staff remembering to record it.',
      note: 'Referral source logged by hand',
    },
    3: {
      finding: 'Lead source is captured automatically and tied to booked visits, so marketing can be judged on real appointments.',
      note: 'Source tied to booked visits',
    },
  },
  Q3: {
    0: {
      finding: 'A missed call or new-patient enquiry waits on voicemail until reception has time, so the patient can book elsewhere.',
      note: 'Missed calls wait on voicemail',
    },
    1: {
      finding: 'Reception tries to call back the same day, but there is no set follow-up, so first contact is inconsistent.',
      note: 'Same-day callback, no sequence',
    },
    2: {
      finding: 'An automated confirmation goes out, then staff still chase by hand, so follow-up depends on who is free.',
      note: 'Auto confirm, manual chase',
    },
    3: {
      finding: 'A missed enquiry gets an instant reply with a booking link and timed follow-ups, so capture does not wait on the desk.',
      note: 'Instant reply and follow-ups',
    },
  },
  Q4: {
    0: {
      finding: 'Unscheduled treatment plans are left for the patient to call back, so approved care sits unbooked in the chart.',
      note: 'Patients left to call back',
    },
    1: {
      finding: 'A clinician or the desk calls once if someone remembers, so high-value cases are recovered only by chance.',
      note: 'One call if remembered',
    },
    2: {
      finding: 'Staff review a list and reach out by hand, so treatment follow-up is structured but labour-heavy.',
      note: 'Manual list review and outreach',
    },
    3: {
      finding: 'Unscheduled treatment plans get a multi-step check-in until the patient books or declines.',
      note: 'Treatment follow-up until booked',
    },
  },
  Q5: {
    0: {
      finding: 'New-patient intake is a paper clipboard typed in by staff, so check-in creates double entry and delays.',
      note: 'Paper intake typed by staff',
    },
    1: {
      finding: 'Intake arrives as a PDF to print or email back, so staff still re-type it into the patient record.',
      note: 'PDF intake re-typed later',
    },
    2: {
      finding: 'A digital form is sent by hand before the visit, so the patient experience is better but the trigger is manual.',
      note: 'Digital form sent manually',
    },
    3: {
      finding: 'Digital intake is sent automatically when the visit is booked and synced to the patient record.',
      note: 'Intake auto-sent on booking',
    },
  },
  Q6: {
    0: {
      finding: 'Appointment reminders are manual calls, or there are none, so no-shows and empty chairs are only spotted on the day.',
      note: 'Manual reminders, empty chairs',
    },
    1: {
      finding: 'There is one basic reminder, and a cancellation leaves an open gap, so the waitlist is not used to refill the chair.',
      note: 'One reminder, gaps stay open',
    },
    2: {
      finding: 'Reminders are automated, but staff still call the waitlist by hand when a slot opens.',
      note: 'Auto reminders, manual waitlist',
    },
    3: {
      finding: 'Reminders run in steps and a cancelled slot is offered to the waitlist straight away.',
      note: 'Reminders plus waitlist fill',
    },
  },
  Q7: {
    0: {
      finding: 'Billing is paper or manual, and overdue balances are chased only now and then, so cash arrives late.',
      note: 'Manual billing, late chasing',
    },
    1: {
      finding: 'Digital invoices go out by hand and reminders are phone calls, so routine chasing takes staff time.',
      note: 'Manual invoices and reminder calls',
    },
    2: {
      finding: 'Payment reminders are automated, but deposits are still collected by hand.',
      note: 'Auto reminders, manual deposits',
    },
    3: {
      finding: 'Deposits, receipts, and payment nudges already run on a schedule, so cash flow needs less chasing.',
      note: 'Deposits and nudges scheduled',
    },
  },
  Q8: {
    0: {
      finding: 'Daily takings wait for an end-of-month spreadsheet and a pile of receipts, so the books stay late and error-prone.',
      note: 'Month-end spreadsheet and receipts',
    },
    1: {
      finding: 'Staff enter daily totals by hand each week, so bookkeeping stays repetitive.',
      note: 'Daily totals entered weekly',
    },
    2: {
      finding: 'Clinic software is exported and imported into accounting, so the transfer is still a manual step.',
      note: 'CSV export into accounting',
    },
    3: {
      finding: 'Payments sync to accounting each day, so the books stay current with little re-typing.',
      note: 'Daily payment sync to books',
    },
  },
  Q9: {
    0: {
      finding: 'Recall depends on patients remembering to call, so routine check-ups quietly drop off.',
      note: 'Patients must remember recall',
    },
    1: {
      finding: 'Reception pulls a recall list only when the desk is quiet, so coverage is inconsistent.',
      note: 'Recall calls when desk is quiet',
    },
    2: {
      finding: 'One automated recall email goes out when a visit is due, so patients who do not reply are missed.',
      note: 'One recall email, no chase',
    },
    3: {
      finding: 'Recall runs as a sequence with a rebooking link, so patients can return without a call list.',
      note: 'Recall sequence with rebooking',
    },
  },
  Q10: {
    0: {
      finding: 'The clinic rarely asks for feedback or reviews after a visit, so public trust grows slowly.',
      note: 'Patient reviews rarely requested',
    },
    1: {
      finding: 'Staff ask for a review verbally when they remember, so few of those asks turn into reviews.',
      note: 'Verbal review ask if remembered',
    },
    2: {
      finding: 'Review requests go out in a monthly batch, so the ask arrives late.',
      note: 'Monthly batch review requests',
    },
    3: {
      finding: 'A post-visit check routes happy patients to a review and flags unhappy replies privately.',
      note: 'Post-visit review routing works',
    },
  },
  Q11: {
    0: {
      finding: 'If the lead receptionist is away, the desk slows down because key workflows live in one person’s head.',
      note: 'Desk work lives in one head',
    },
    1: {
      finding: 'Basic notes exist, but cover still means calling the absent person with questions.',
      note: 'Cover still needs a phone call',
    },
    2: {
      finding: 'Written checklists cover most front-desk tasks, so absence is manageable with some friction.',
      note: 'Front-desk checklists already exist',
    },
    3: {
      finding: 'Clear procedures and automated desk workflows keep routine work moving when someone is away.',
      note: 'Desk runs without one person',
    },
  },
  Q12: {
    0: {
      finding: 'New front-desk staff learn by shadowing whoever is free, so ramp-up is slow and uneven.',
      note: 'New staff learn by shadowing',
    },
    1: {
      finding: 'Onboarding is a verbal walkthrough plus scattered docs, so early mistakes repeat.',
      note: 'Verbal onboarding, scattered docs',
    },
    2: {
      finding: 'A standard onboarding checklist is tracked by hand, so the manager still carries the process.',
      note: 'Onboarding checklist tracked manually',
    },
    3: {
      finding: 'Onboarding tasks, access, and procedures are already set up so new staff can start from one place.',
      note: 'Onboarding tasks already automated',
    },
  },
  Q13: {
    0: {
      finding: 'The same patient details are typed into forms, the clinic system, spreadsheets, chat, and billing, so admin and errors pile up.',
      note: 'Patient data typed repeatedly',
    },
    1: {
      finding: 'At least two or three tools still need copy-paste, so the same details are entered more than once.',
      note: 'Copy-paste across several tools',
    },
    2: {
      finding: 'Double entry happens only for some reports or campaigns, so most records already stay in one place.',
      note: 'Occasional double entry only',
    },
    3: {
      finding: 'Systems sync from one source of truth, so patient details are rarely typed twice.',
      note: 'Systems sync from one record',
    },
  },
  Q14: {
    0: {
      finding: 'Weekly clinic health is judged by feel and the bank balance, so problems show up late.',
      note: 'Clinic health judged by feel',
    },
    1: {
      finding: 'Someone builds a spreadsheet once a month, so the numbers arrive after the week has passed.',
      note: 'Monthly spreadsheet, lagging view',
    },
    2: {
      finding: 'Built-in clinic reports are checked by hand each week, so visibility depends on someone pulling them.',
      note: 'Weekly reports pulled by hand',
    },
    3: {
      finding: 'A weekly digest of bookings, no-shows, recalls, and revenue already reaches the owner or manager.',
      note: 'Weekly clinic digest automated',
    },
  },
}

function words(text) {
  return String(text || '')
    .replace(/[—–]/g, ' ')
    .replace(/[^A-Za-z0-9+/' -]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
}

const STOP = new Set(['a', 'an', 'the', 'and', 'or', 'of', 'to', 'for', 'in', 'on', 'with', 'by', 'from', 'as', 'at', 'is', 'are', 'be'])

function noteFrom(label, signal) {
  const source = [...words(label), ...words(signal)]
  const picked = []
  for (const word of source) {
    if (picked.length >= 6) break
    if (picked.length >= 4 && STOP.has(word.toLowerCase())) continue
    if (!picked.includes(word)) picked.push(word)
  }
  while (picked.length < 4) picked.push('today')
  return picked.slice(0, 6).join(' ')
}

function clause(text) {
  return String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.]+$/, '')
}

function findingFrom(label, signal) {
  const practice = clause(label)
  const consequence = clause(signal)
  const start = `${practice.charAt(0).toUpperCase()}${practice.slice(1)}`
  const result = `${consequence.charAt(0).toUpperCase()}${consequence.slice(1)}`
  return `${start}. ${result}.`
}

for (const file of fs.readdirSync(dir)) {
  if (!file.endsWith('.json') || file === 'index.json') continue
  const full = path.join(dir, file)
  const playbook = JSON.parse(fs.readFileSync(full, 'utf8'))
  for (const question of playbook.questions || []) {
    for (const option of question.options || []) {
      const custom = playbook.id === 'dental' ? DENTAL[question.id]?.[option.score] : null
      option.finding = custom?.finding || findingFrom(option.label, option.signal)
      option.note = custom?.note || noteFrom(option.label, option.signal)
    }
  }
  fs.writeFileSync(full, `${JSON.stringify(playbook, null, 2)}\n`)
  console.log(playbook.id, playbook.questions.length)
}
