function envValue(env, key) {
  const value = env[key]
  return typeof value === 'string' ? value.trim() : ''
}

function reportEmailText({ lead, report }) {
  return [
    `Hi ${lead.name},`,
    '',
    `Your ${report.title.toLowerCase()} is attached as a PDF.`,
    'The same report is also available on the page after you unlock it.',
    '',
    'If you want to walk through the plan, book a 30-minute call:',
    'https://calendly.com/rishavmishra1/discovery-call-with-rishav',
    '',
    'Rishav Mishra',
    'rishavmishra.com',
  ].join('\n')
}

async function sendResend({ env, fetchImpl, lead, report, pdf, filename }) {
  const apiKey = envValue(env, 'RESEND_API_KEY')
  const from = envValue(env, 'REPORT_FROM_EMAIL')
  if (!apiKey || !from) return { skipped: true }

  const replyTo = envValue(env, 'REPLY_TO') || 'rishavmishra1@gmail.com'
  const response = await fetchImpl('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [lead.email],
      bcc: [replyTo],
      reply_to: replyTo,
      subject: `${report.title} for ${lead.name}`,
      text: reportEmailText({ lead, report }),
      attachments: [
        {
          filename,
          content: pdf.toString('base64'),
        },
      ],
    }),
  })
  const text = await response.text()
  if (!response.ok) throw new Error(`Resend failed (${response.status}): ${text.slice(0, 180)}`)
  return { sent: true, provider: 'resend' }
}

async function sendSmtp({ env, lead, report, pdf, filename }) {
  const user = envValue(env, 'SMTP_USER')
  const pass = envValue(env, 'SMTP_PASS')
  if (!user || !pass) return { skipped: true }

  const nodemailer = await import('nodemailer')
  const transporter = nodemailer.createTransport({
    host: envValue(env, 'SMTP_HOST') || 'smtp.gmail.com',
    port: Number(envValue(env, 'SMTP_PORT') || 465),
    secure: envValue(env, 'SMTP_SECURE') !== 'false',
    auth: { user, pass },
  })
  const replyTo = envValue(env, 'REPLY_TO') || 'rishavmishra1@gmail.com'
  await transporter.sendMail({
    from: envValue(env, 'REPORT_FROM_EMAIL') || user,
    to: lead.email,
    bcc: replyTo,
    replyTo,
    subject: `${report.title} for ${lead.name}`,
    text: reportEmailText({ lead, report }),
    attachments: [{ filename, content: pdf }],
  })
  return { sent: true, provider: 'smtp' }
}

export async function sendReportEmail({ env = process.env, fetchImpl = fetch, lead, report, pdf, filename }) {
  if (envValue(env, 'RESEND_API_KEY') && envValue(env, 'REPORT_FROM_EMAIL')) {
    return sendResend({ env, fetchImpl, lead, report, pdf, filename })
  }
  if (envValue(env, 'SMTP_USER') && envValue(env, 'SMTP_PASS')) {
    return sendSmtp({ env, lead, report, pdf, filename })
  }
  return { skipped: true }
}
