import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { processLeadRequest } from './api/_handler.js'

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
  async function serveLead(req, res, next) {
    const url = req.url?.split('?')[0]
    if (url !== '/api/lead') {
      next()
      return
    }

    const result = await processLeadRequest({
      method: req.method,
      headers: req.headers,
      body: req.method === 'POST' ? await readJson(req) : {},
    })
    res.statusCode = result.status
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify(result.body))
  }

  function serveAuditPreview(req, res, next) {
    const url = req.url?.split('?')[0]
    if (url === '/audit' || url === '/audit/') {
      req.url = '/audit/index.html'
    }
    next()
  }

  function serveAuditDev(req, res, next) {
    const url = req.url?.split('?')[0]
    if (url === '/audit' || url === '/audit/') {
      req.url = '/index.html'
    }
    next()
  }

  return {
    name: 'lead-api-and-audit-route',
    configureServer(server) {
      server.middlewares.use(serveLead)
      server.middlewares.use(serveAuditDev)
    },
    configurePreviewServer(server) {
      server.middlewares.use(serveLead)
      server.middlewares.use(serveAuditPreview)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), leadApiPlugin()],
  appType: 'mpa',
})
