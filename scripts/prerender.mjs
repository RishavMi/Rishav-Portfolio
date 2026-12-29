import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDir = path.join(rootDir, 'dist')
const distIndex = path.join(distDir, 'index.html')
const emptyRoot = /<div id="root"><\/div>/
const jsonLdScript = /<script type="application\/ld\+json">[\s\S]*?<\/script>/

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
}

function applyMeta(html, meta) {
  if (!meta) return html
  const title = escapeHtml(meta.title)
  const description = escapeHtml(meta.description)
  const canonical = escapeHtml(meta.canonical)
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${description}" />`,
    )
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${canonical}" />`)
    .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${canonical}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${title}" />`)
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${description}" />`,
    )
    .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${title}" />`)
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${description}" />`,
    )
}

function replaceJsonLd(html, data) {
  if (!jsonLdScript.test(html)) {
    throw new Error('Could not find JSON-LD in the HTML template.')
  }
  return html.replace(jsonLdScript, `<script type="application/ld+json">${JSON.stringify(data)}</script>`)
}

function faqJsonLd(page) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: page.seo_title,
        url: page.canonical,
        description: page.meta_description,
        isPartOf: { '@id': 'https://rishavmishra.com/#website' },
        about: { '@id': 'https://rishavmishra.com/#business' },
      },
      {
        '@type': 'FAQPage',
        url: page.canonical,
        mainEntity: page.faqs.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  }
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
    const { INDUSTRY_PAGES } = await vite.ssrLoadModule('/src/lib/industry-pages.js')
    const template = fs.readFileSync(distIndex, 'utf8')
    if (!emptyRoot.test(template)) {
      throw new Error('Could not find an empty <div id="root"></div> in dist/index.html.')
    }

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
        mustInclude: 'See where time, leads, and daily work are slipping.',
        meta: {
          title: 'Free AI Automation Audit | Rishav Mishra',
          description:
            'Take a short AI automation audit for personal work or a business team. Preview the result, then unlock a full report with scores, recommended workflows, and a practical next step.',
          canonical: 'https://rishavmishra.com/audit',
        },
      },
      ...INDUSTRY_PAGES.map((page) => ({
        url: page.path,
        outFile: path.join(distDir, 'audit', page.slug, 'index.html'),
        mustInclude: page.h1,
        meta: {
          title: page.seo_title,
          description: page.meta_description,
          canonical: page.canonical,
        },
        jsonLd: faqJsonLd(page),
        faqQuestion: page.faqs[0].question,
      })),
      {
        url: '/privacy',
        outFile: path.join(distDir, 'privacy', 'index.html'),
        mustInclude: 'What this site collects',
        meta: {
          title: 'Privacy | Rishav Mishra',
          description:
            'What rishavmishra.com collects: enquiry and audit form details used to reply and email the report, plus optional analytics cookies that stay off until you accept them.',
          canonical: 'https://rishavmishra.com/privacy',
        },
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'Privacy',
          url: 'https://rishavmishra.com/privacy',
          description:
            'What rishavmishra.com collects: enquiry and audit form details used to reply and email the report, plus optional analytics cookies that stay off until you accept them.',
          isPartOf: { '@id': 'https://rishavmishra.com/#website' },
        },
      },
    ]

    for (const page of pages) {
      const appHtml = render(page.url)
      if (!appHtml.includes(page.mustInclude)) {
        throw new Error(`Pre-render output for ${page.url} is missing expected copy.`)
      }

      let html = applyMeta(template, page.meta).replace(emptyRoot, `<div id="root">${appHtml}</div>`)
      if (!html.includes('G-52GPE3353Y') || !html.includes("analytics_storage: 'denied'")) {
        throw new Error(`Pre-render output for ${page.url} is missing the consent-gated Google tag.`)
      }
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
      if (page.jsonLd) {
        html = replaceJsonLd(html, page.jsonLd)
        if (page.faqQuestion) {
          if (!html.includes(page.faqQuestion) || !html.includes('"FAQPage"')) {
            throw new Error(`Pre-render output for ${page.url} is missing FAQ JSON-LD.`)
          }
        }
        if (html.includes('What does AI workflow automation look like for a small business?')) {
          throw new Error(`Pre-render output for ${page.url} still has the homepage FAQ JSON-LD.`)
        }
        if (!html.includes(`<link rel="canonical" href="${page.meta.canonical}" />`)) {
          throw new Error(`Pre-render output for ${page.url} is missing its canonical URL.`)
        }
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
