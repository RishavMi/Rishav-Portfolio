import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDir = path.join(rootDir, 'dist')
const distIndex = path.join(distDir, 'index.html')
const emptyRoot = /<div id="root"><\/div>/

const pages = [
  {
    url: '/',
    outFile: distIndex,
    mustInclude: 'Practical AI and automation',
    meta: null,
  },
  {
    url: '/audit',
    outFile: path.join(distDir, 'audit', 'index.html'),
    mustInclude: 'See the three workflows worth automating first.',
    meta: {
      title: 'Free AI Automation Audit | Rishav Mishra',
      description:
        'Take a short AI automation audit. Answer seven questions about your role, tools, and repetitive work, then get a plain-language report with three practical opportunities and a first step for each.',
      canonical: 'https://rishavmishra.com/audit',
    },
  },
]

function applyMeta(html, meta) {
  if (!meta) return html
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${meta.title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${meta.description}" />`,
    )
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${meta.canonical}" />`)
    .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${meta.canonical}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${meta.title}" />`)
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${meta.description}" />`,
    )
    .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${meta.title}" />`)
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${meta.description}" />`,
    )
}

async function prerender() {
  if (!fs.existsSync(distIndex)) {
    throw new Error('dist/index.html is missing. Run vite build before pre-rendering.')
  }

  const vite = await createServer({
    root: rootDir,
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'error',
  })

  try {
    const { render } = await vite.ssrLoadModule('/src/entry-server.jsx')
    const template = fs.readFileSync(distIndex, 'utf8')
    if (!emptyRoot.test(template)) {
      throw new Error('Could not find an empty <div id="root"></div> in dist/index.html.')
    }

    for (const page of pages) {
      const appHtml = render(page.url)
      if (!appHtml.includes(page.mustInclude)) {
        throw new Error(`Pre-render output for ${page.url} is missing expected copy.`)
      }

      let html = applyMeta(template, page.meta).replace(emptyRoot, `<div id="root">${appHtml}</div>`)
      if (page.url === '/audit') {
        html = html.replace(
          '</head>',
          `    <script type="application/ld+json">${JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: 'Free AI Automation Audit',
            url: 'https://rishavmishra.com/audit',
            description: page.meta.description,
            isPartOf: { '@id': 'https://rishavmishra.com/#website' },
            about: { '@id': 'https://rishavmishra.com/#business' },
          })}</script>\n  </head>`,
        )
      }
      fs.mkdirSync(path.dirname(page.outFile), { recursive: true })
      fs.writeFileSync(page.outFile, html)
      console.log(`Pre-rendered static HTML into ${path.relative(rootDir, page.outFile)}`)
    }
  } finally {
    await vite.close()
  }
}

prerender().catch((error) => {
  console.error(error)
  process.exit(1)
})
