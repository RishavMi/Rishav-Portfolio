import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distIndex = path.join(rootDir, 'dist', 'index.html')
const emptyRoot = /<div id="root"><\/div>/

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
    const appHtml = render()

    if (!appHtml.includes('Practical AI and automation')) {
      throw new Error('Pre-render output is missing the hero heading.')
    }

    const template = fs.readFileSync(distIndex, 'utf8')
    if (!emptyRoot.test(template)) {
      throw new Error('Could not find an empty <div id="root"></div> in dist/index.html.')
    }

    fs.writeFileSync(distIndex, template.replace(emptyRoot, `<div id="root">${appHtml}</div>`))
    console.log('Pre-rendered static HTML into dist/index.html')
  } finally {
    await vite.close()
  }
}

prerender().catch((error) => {
  console.error(error)
  process.exit(1)
})
