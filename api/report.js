import { processReportRequest } from './_handler.js'

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body
  if (typeof req.body === 'string' && req.body) {
    try {
      return JSON.parse(req.body)
    } catch {
      return {}
    }
  }

  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  if (chunks.length === 0) return {}
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    return {}
  }
}

export default async function handler(req, res) {
  const result = await processReportRequest({
    method: req.method,
    body: await readBody(req),
  })

  res.statusCode = result.status
  res.setHeader('Cache-Control', 'no-store')
  if (result.pdf) {
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`)
    res.end(result.pdf)
    return
  }
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(result.body))
}
