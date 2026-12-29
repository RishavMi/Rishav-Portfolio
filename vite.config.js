import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { processLeadRequest, processReportRequest, processSiteCheckRequest } from './api/_handler.js'

function readJson(req) {
  return new Promise((resolve) => {
    const chunks = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({})
        return
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        resolve({})
      }
    })
  })
}

function leadApiPlugin() {
  async function serveApi(req, res, next) {
    const url = req.url?.split('?')[0]
    if (url === '/api/lead') {
      const result = await processLeadRequest({
        method: req.method,
        headers: req.headers,
        body: req.method === 'POST' ? await readJson(req) : {},
      })
      res.statusCode = result.status
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(result.body))
      return
    }

    if (url === '/api/site-check') {
      const result = await processSiteCheckRequest({
        method: req.method,
        headers: req.headers,
        body: req.method === 'POST' ? await readJson(req) : {},
      })
      res.statusCode = result.status
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(result.body))
      return
    }

    if (url === '/api/report') {
      const result = await processReportRequest({
        method: req.method,
        body: req.method === 'POST' ? await readJson(req) : {},
      })
      res.statusCode = result.status
      if (result.pdf) {
        res.setHeader('Content-Type', 'application/pdf')
        res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`)
        res.end(result.pdf)
        return
      }
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(result.body))
      return
    }

    next()
  }

  const industryAuditPath = /^\/audit\/(law-accounting|real-estate|home-services|dental|agency|coaches|ecommerce)\/?$/

  function withSearch(pathname, originalUrl) {
    const search = originalUrl?.includes('?') ? originalUrl.slice(originalUrl.indexOf('?')) : ''
    return `${pathname}${search}`
  }

  function serveAuditPreview(req, res, next) {
    const url = req.url?.split('?')[0]
    if (url === '/audit' || url === '/audit/') {
      req.url = withSearch('/audit/index.html', req.url)
    } else if (url === '/privacy' || url === '/privacy/') {
      req.url = withSearch('/privacy/index.html', req.url)
    } else {
      const match = url?.match(industryAuditPath)
      if (match) req.url = withSearch(`/audit/${match[1]}/index.html`, req.url)
    }
    next()
  }

  function serveAuditDev(req, res, next) {
    const url = req.url?.split('?')[0]
    if (url === '/audit' || url === '/audit/' || url === '/privacy' || url === '/privacy/' || industryAuditPath.test(url || '')) {
      req.url = withSearch('/index.html', req.url)
    }
    next()
  }

  return {
    name: 'lead-api-and-audit-route',
    configureServer(server) {
      server.middlewares.use(serveApi)
      server.middlewares.use(serveAuditDev)
    },
    configurePreviewServer(server) {
      server.middlewares.use(serveApi)
      server.middlewares.use(serveAuditPreview)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), leadApiPlugin()],
  appType: 'mpa',
  preview: {
    allowedHosts: ['rishavmishra.com', 'www.rishavmishra.com'],
  },
})
