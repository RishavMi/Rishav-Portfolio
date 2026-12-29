import dns from 'node:dns/promises'
import net from 'node:net'

export const SITE_CHECK_UA = 'RishavMishraAudit/1.0 (+https://rishavmishra.com; homepage audit)'
export const SITE_CHECK_TIMEOUT_MS = 7000
export const SITE_CHECK_MAX_BYTES = 180_000
const MAX_REDIRECTS = 3

const CHECK_DEFS = [
  {
    id: 'https',
    label: 'HTTPS',
    why: 'Visitors and browsers treat a padlock as a basic sign that the page is safe to use.',
    missing: 'Serve the homepage over HTTPS so enquiries are not sent on an unencrypted page.',
  },
  {
    id: 'viewport',
    label: 'Mobile viewport',
    why: 'Most first visits happen on a phone. Without a viewport tag the page is hard to use.',
    missing: 'Add a mobile viewport tag so the homepage is readable on a phone.',
  },
  {
    id: 'title',
    label: 'Page title',
    why: 'The title is what people see in the browser tab and in search results.',
    missing: 'Give the homepage a clear title that names the business and what it does.',
  },
  {
    id: 'description',
    label: 'Meta description',
    why: 'A short description helps a visitor decide whether to enquire before they read the whole page.',
    missing: 'Add a one- or two-sentence meta description that says who you help and how to get in touch.',
  },
  {
    id: 'contactForm',
    label: 'Contact form',
    why: 'A form lets a visitor leave a request when nobody is free to reply.',
    missing: 'Add a short contact form so a visitor can leave a request outside office hours.',
  },
  {
    id: 'emailOrPhone',
    label: 'Email or phone visible',
    why: 'A visible email or phone number gives a visitor a direct way to reach you.',
    missing: 'Show an email address or phone number on the homepage.',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp or click-to-chat',
    why: 'A click-to-chat link lets a visitor start a conversation without copying a number.',
    missing: 'Add a WhatsApp or click-to-chat link if that is how customers already write to you.',
  },
  {
    id: 'liveChat',
    label: 'Live chat widget',
    why: 'Live chat can take a first message while the team is busy.',
    missing: 'If nobody can reply instantly, an automatic first reply still captures the enquiry.',
  },
  {
    id: 'booking',
    label: 'Online booking link',
    why: 'A booking link turns interest into a confirmed time without a back-and-forth.',
    missing: 'Add an online booking link so a visitor can pick a time without waiting for a reply.',
  },
  {
    id: 'newsletter',
    label: 'Email capture',
    why: 'An email signup keeps a visitor in touch when they are not ready to buy today.',
    missing: 'Offer a simple email signup if you want to follow up with people who are not ready yet.',
  },
  {
    id: 'analytics',
    label: 'Analytics or tags',
    why: 'Analytics show which pages people visit before they enquire.',
    missing: 'Add a basic analytics tag so you can see which pages lead to enquiries.',
  },
  {
    id: 'crm',
    label: 'CRM or marketing script',
    why: 'A CRM or marketing script can store a lead instead of leaving it only in an inbox.',
    missing: 'Send new form or chat leads into one list or CRM so they are not copied by hand.',
  },
  {
    id: 'jsonLd',
    label: 'Structured data',
    why: 'Structured data helps search tools read the business name, contact, and offer.',
    missing: 'Add JSON-LD for the business name and contact details.',
  },
  {
    id: 'social',
    label: 'Social links',
    why: 'Social links give a visitor another public place to check that the business is real.',
    missing: 'Link the social profiles you actually use.',
  },
  {
    id: 'ecommerce',
    label: 'Online store platform',
    why: 'If you sell online, the store platform is part of how orders and follow-up work.',
    missing: 'No Shopify or WooCommerce markers were found on the homepage. That is only a gap if you sell online.',
  },
]

function trim(value, max = 300) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}

function decodeEntities(value) {
  return String(value || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
}

export function normalizeWebsiteUrl(input) {
  const raw = trim(input, 200)
  if (!raw) return { ok: false, error: 'empty' }
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`
  let parsed
  try {
    parsed = new URL(withScheme)
  } catch {
    return { ok: false, error: 'invalid' }
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return { ok: false, error: 'scheme' }
  if (parsed.username || parsed.password) return { ok: false, error: 'credentials' }
  const port = parsed.port
  if (port && port !== '80' && port !== '443') return { ok: false, error: 'port' }
  parsed.hash = ''
  return { ok: true, url: parsed }
}

function ipv4ToInt(ip) {
  return ip.split('.').reduce((sum, part) => (sum << 8) + Number(part), 0) >>> 0
}

function inCidr4(ip, base, bits) {
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0
  return (ipv4ToInt(ip) & mask) === (ipv4ToInt(base) & mask)
}

export function isPrivateIp(ip) {
  const value = String(ip || '').trim().toLowerCase()
  if (!value) return true
  if (net.isIP(value) === 4) {
    return (
      inCidr4(value, '0.0.0.0', 8) ||
      inCidr4(value, '10.0.0.0', 8) ||
      inCidr4(value, '100.64.0.0', 10) ||
      inCidr4(value, '127.0.0.0', 8) ||
      inCidr4(value, '169.254.0.0', 16) ||
      inCidr4(value, '172.16.0.0', 12) ||
      inCidr4(value, '192.0.0.0', 24) ||
      inCidr4(value, '192.168.0.0', 16) ||
      inCidr4(value, '198.18.0.0', 15) ||
      inCidr4(value, '224.0.0.0', 4) ||
      inCidr4(value, '240.0.0.0', 4)
    )
  }
  if (net.isIP(value) === 6) {
    if (value === '::' || value === '::1') return true
    if (value.startsWith('fc') || value.startsWith('fd') || value.startsWith('fe80')) return true
    const mapped = value.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/)
    if (mapped) return isPrivateIp(mapped[1])
    return false
  }
  return true
}

export function isBlockedHostname(hostname) {
  const host = String(hostname || '')
    .trim()
    .toLowerCase()
    .replace(/\.$/, '')
  if (!host) return true
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) return true
  if (host === 'metadata.google.internal' || host.endsWith('.google.internal')) return true
  if (net.isIP(host) && isPrivateIp(host)) return true
  return false
}

async function resolvePublicHost(hostname, lookup = dns.lookup) {
  if (isBlockedHostname(hostname)) {
    const error = new Error('blocked-host')
    error.code = 'blocked'
    throw error
  }
  if (net.isIP(hostname)) {
    if (isPrivateIp(hostname)) {
      const error = new Error('blocked-ip')
      error.code = 'blocked'
      throw error
    }
    return [hostname]
  }
  const records = await lookup(hostname, { all: true, verbatim: true })
  const addresses = (Array.isArray(records) ? records : [records]).map((item) => item.address).filter(Boolean)
  if (addresses.length === 0) {
    const error = new Error('unresolved')
    error.code = 'unresolved'
    throw error
  }
  if (addresses.some((address) => isPrivateIp(address))) {
    const error = new Error('blocked-resolved-ip')
    error.code = 'blocked'
    throw error
  }
  return addresses
}

function headerValue(headers, name) {
  if (!headers) return ''
  if (typeof headers.get === 'function') return headers.get(name) || ''
  return headers[name] || headers[name.toLowerCase()] || ''
}

async function readCapped(response, maxBytes) {
  if (response.body && typeof response.body.getReader === 'function') {
    const reader = response.body.getReader()
    const chunks = []
    let size = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > maxBytes) {
        try {
          await reader.cancel()
        } catch {
          // The size cap already stopped the read.
        }
        const error = new Error('too-large')
        error.code = 'too-large'
        throw error
      }
      chunks.push(Buffer.from(value))
    }
    return Buffer.concat(chunks).toString('utf8')
  }
  const text = await response.text()
  if (Buffer.byteLength(text, 'utf8') > maxBytes) {
    const error = new Error('too-large')
    error.code = 'too-large'
    throw error
  }
  return text
}

async function fetchOnce(url, { fetchImpl, lookup, timeoutMs, maxBytes, signal }) {
  await resolvePublicHost(url.hostname, lookup)
  const response = await fetchImpl(url.href, {
    method: 'GET',
    redirect: 'manual',
    signal,
    headers: {
      Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.1',
      'User-Agent': SITE_CHECK_UA,
    },
  })
  const status = response.status
  if (status >= 300 && status < 400) {
    const location = headerValue(response.headers, 'location')
    return { redirect: location, status, headers: response.headers, html: '', url }
  }
  const html = await readCapped(response, maxBytes)
  return { redirect: '', status, headers: response.headers, html, url, timeoutMs }
}

async function fetchPublicHtml(startUrl, options) {
  const timeoutMs = options.timeoutMs || SITE_CHECK_TIMEOUT_MS
  const maxBytes = options.maxBytes || SITE_CHECK_MAX_BYTES
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  const started = Date.now()
  try {
    let current = startUrl
    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      const result = await fetchOnce(current, { ...options, timeoutMs, maxBytes, signal: controller.signal })
      if (!result.redirect) {
        return { ...result, elapsedMs: Date.now() - started, finalUrl: current }
      }
      let next
      try {
        next = new URL(result.redirect, current)
      } catch {
        const error = new Error('bad-redirect')
        error.code = 'blocked'
        throw error
      }
      const normalized = normalizeWebsiteUrl(next.href)
      if (!normalized.ok) {
        const error = new Error('blocked-redirect')
        error.code = 'blocked'
        throw error
      }
      current = normalized.url
    }
    const error = new Error('too-many-redirects')
    error.code = 'blocked'
    throw error
  } finally {
    clearTimeout(timer)
  }
}

function attr(html, tagRe) {
  const match = html.match(tagRe)
  return match ? decodeEntities(trim(match[1], 180)) : ''
}

function visibleText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
}

function findInternalHrefs(html, baseUrl) {
  const matches = [...html.matchAll(/href\s*=\s*["']([^"']+)["']/gi)]
  const found = []
  const seen = new Set()
  for (const match of matches) {
    const href = match[1]
    if (!/(contact|book|pricing|appointment|schedule)/i.test(href)) continue
    try {
      const next = new URL(href, baseUrl)
      if (next.hostname !== baseUrl.hostname) continue
      if (next.protocol !== 'http:' && next.protocol !== 'https:') continue
      next.hash = ''
      if (next.href === baseUrl.href || seen.has(next.href)) continue
      seen.add(next.href)
      found.push(next)
      if (found.length === 2) break
    } catch {
      // Ignore malformed links.
    }
  }
  return found
}

export function analyzeHtml(html, { url, headers = {}, elapsedMs = 0, extraHtml = '' } = {}) {
  const source = `${html || ''}\n${extraHtml || ''}`
  const lower = source.toLowerCase()
  const text = visibleText(source)
  const href = typeof url === 'string' ? url : url?.href || ''
  const title = attr(source, /<title[^>]*>([\s\S]*?)<\/title>/i)
  const description =
    attr(source, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["'][^>]*>/i) ||
    attr(source, /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["'][^>]*>/i)
  const viewport = /<meta[^>]+name=["']viewport["'][^>]*>/i.test(source)
  const contactForm =
    /<form[\s\S]*?<\/form>/i.test(source) &&
    /(type=["']email["']|name=["'][^"']*(email|phone|tel|message|enquiry|inquiry|contact)[^"']*["']|<textarea)/i.test(source)
  const emailVisible = /mailto:[^"'>\s]+/i.test(source) || /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text)
  const phoneVisible = /tel:[^"'>\s]+/i.test(source) || /(?:\+|00)\d[\d\s().-]{6,}\d/.test(text)
  const whatsapp = /(wa\.me\/|api\.whatsapp\.com\/|whatsapp\.com\/send|web\.whatsapp\.com\/send)/i.test(source)
  const liveChat =
    /(intercom|widget\.intercom\.io|tawk\.to|embed\.tawk\.to|crisp\.chat|client\.crisp\.chat|drift\.com|js\.driftt\.com|hubspot.*conversations|js\.hs-scripts\.com|tidio|code\.tidio\.co|zendesk|static\.zdassets\.com|livechatinc|helpscout|beacon-v2|freshchat|wchat\.freshchat|olark)/i.test(
      lower,
    )
  const booking =
    /(calendly\.com|acuityscheduling\.com|app\.acuityscheduling|cal\.com\/|setmore\.com|squareup\.com\/appointments|book\.squareup|zocdoc\.com|simplybook\.(me|it)|youcanbook\.me|bookings\.google|appointlet\.com|oncehub\.com)/i.test(
      lower,
    )
  const newsletter =
    /(newsletter|mailing list|subscribe|mc-embedded|list-manage\.com|klaviyo|convertkit|ck\.page|email.?signup)/i.test(lower) &&
    /(type=["']email["']|name=["'][^"']*email)/i.test(source)
  const analytics = /(googletagmanager\.com\/gtm\.js|gtag\(|google-analytics\.com|googletagmanager\.com\/gtag|facebook\.net\/.*fbevents|fbq\(|connect\.facebook\.net)/i.test(
    source,
  )
  const crm = /(js\.hs-scripts\.com|hsforms|hubspot|list-manage\.com|mailchimp|chimpstatic|zoho\.com\/crm|salesiq\.zoho|pipedrive|activehosted|activecampaign)/i.test(
    lower,
  )
  const jsonLd = /<script[^>]+type=["']application\/ld\+json["'][^>]*>/i.test(source)
  const social = /(facebook\.com\/|instagram\.com\/|linkedin\.com\/|twitter\.com\/|x\.com\/|youtube\.com\/|tiktok\.com\/)/i.test(source)
  const ecommerce = /(cdn\.shopify\.com|myshopify\.com|shopify-section|woocommerce|wp-content\/plugins\/woocommerce|wc-ajax)/i.test(lower)
  const https = href.startsWith('https://')
  const flags = {
    https,
    viewport,
    title: Boolean(title),
    description: Boolean(description),
    contactForm,
    emailOrPhone: emailVisible || phoneVisible,
    whatsapp,
    liveChat,
    booking,
    newsletter,
    analytics,
    crm,
    jsonLd,
    social,
    ecommerce,
  }

  return {
    title,
    description,
    elapsedMs: Math.max(0, Math.round(elapsedMs)),
    contentType: trim(headerValue(headers, 'content-type'), 80),
    flags,
  }
}

function checksFromFlags(flags) {
  return CHECK_DEFS.map((item) => {
    const passed = Boolean(flags[item.id])
    return {
      id: item.id,
      label: item.label,
      passed,
      why: item.why,
      suggestion: passed ? '' : item.missing,
    }
  })
}

export function failedSiteCheck({ url = '', reason = 'failed', checkedOn = new Date() } = {}) {
  const dateLabel = checkedOn.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  const polite =
    reason === 'blocked'
      ? `We could not check that address. It looks local or private, so the homepage was not fetched.`
      : reason === 'timeout'
        ? `We tried to check your homepage on ${dateLabel}, but the site did not respond in time.`
        : `We tried to check your homepage on ${dateLabel}, but the page could not be read.`
  return {
    ok: false,
    skipped: false,
    url: trim(url, 200),
    checkedOn: checkedOn.toISOString(),
    dateLabel,
    reason,
    note: `${polite} The rest of this report uses your answers only.`,
    checks: [],
    summary: polite,
  }
}

export function skippedSiteCheck() {
  return {
    ok: false,
    skipped: true,
    url: '',
    checks: [],
    note: 'No website was provided, so this report uses your answers only.',
    summary: 'No website provided.',
  }
}

export function buildSiteCheckResult({ url, finalUrl, analysis, checkedOn = new Date(), contactChecked = false }) {
  const dateLabel = checkedOn.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  const checks = checksFromFlags(analysis.flags)
  const missing = checks.filter((item) => !item.passed && item.id !== 'ecommerce').map((item) => item.label)
  const present = checks.filter((item) => item.passed).map((item) => item.label)
  const summary = `We checked your homepage on ${dateLabel}. Found: ${present.slice(0, 6).join(', ') || 'none of the listed items'}. Not found: ${missing.slice(0, 6).join(', ') || 'none of the listed items'}.`
  return {
    ok: true,
    skipped: false,
    url: trim(url, 200),
    finalUrl: trim(finalUrl || url, 200),
    checkedOn: checkedOn.toISOString(),
    dateLabel,
    title: analysis.title,
    description: analysis.description,
    elapsedMs: analysis.elapsedMs,
    contactChecked,
    checks,
    flags: analysis.flags,
    note: `We checked your homepage on ${dateLabel}. These marks come only from that page${contactChecked ? ' and up to two linked pages' : ''}.`,
    summary,
  }
}

export function sanitizeSiteCheck(input) {
  if (!input || typeof input !== 'object') return null
  if (input.skipped) return skippedSiteCheck()
  if (!input.ok) {
    return failedSiteCheck({
      url: input.url,
      reason: trim(input.reason, 40) || 'failed',
      checkedOn: input.checkedOn ? new Date(input.checkedOn) : new Date(),
    })
  }
  const flags = {}
  for (const item of CHECK_DEFS) flags[item.id] = Boolean(input.flags?.[item.id] ?? input.checks?.find((check) => check.id === item.id)?.passed)
  const analysis = {
    title: trim(input.title, 180),
    description: trim(input.description, 240),
    elapsedMs: Number(input.elapsedMs) || 0,
    flags,
  }
  return buildSiteCheckResult({
    url: input.url,
    finalUrl: input.finalUrl,
    analysis,
    checkedOn: input.checkedOn ? new Date(input.checkedOn) : new Date(),
    contactChecked: Boolean(input.contactChecked),
  })
}

export async function checkSite(rawUrl, options = {}) {
  const checkedOn = options.now ? new Date(options.now) : new Date()
  const normalized = normalizeWebsiteUrl(rawUrl)
  if (!normalized.ok) return failedSiteCheck({ url: rawUrl, reason: normalized.error === 'scheme' ? 'blocked' : 'failed', checkedOn })

  const fetchImpl = options.fetchImpl || fetch
  const lookup = options.lookup || dns.lookup
  try {
    const homepage = await fetchPublicHtml(normalized.url, {
      fetchImpl,
      lookup,
      timeoutMs: options.timeoutMs || SITE_CHECK_TIMEOUT_MS,
      maxBytes: options.maxBytes || SITE_CHECK_MAX_BYTES,
    })
    if (homepage.status >= 400) {
      return failedSiteCheck({ url: normalized.url.href, reason: 'failed', checkedOn })
    }
    let extraHtml = ''
    let contactChecked = false
    const pageUrls = findInternalHrefs(homepage.html, homepage.finalUrl)
    for (const pageUrl of pageUrls) {
      try {
        const extra = await fetchPublicHtml(pageUrl, {
          fetchImpl,
          lookup,
          timeoutMs: Math.min(3000, options.timeoutMs || SITE_CHECK_TIMEOUT_MS),
          maxBytes: options.maxBytes || SITE_CHECK_MAX_BYTES,
        })
        if (extra.status < 400) {
          extraHtml += `\n${extra.html}`
          contactChecked = true
        }
      } catch {
        // A missing internal page should not fail the homepage check.
      }
    }
    const analysis = analyzeHtml(homepage.html, {
      url: homepage.finalUrl.href,
      headers: homepage.headers,
      elapsedMs: homepage.elapsedMs,
      extraHtml,
    })
    return buildSiteCheckResult({
      url: normalized.url.href,
      finalUrl: homepage.finalUrl.href,
      analysis,
      checkedOn,
      contactChecked,
    })
  } catch (error) {
    const reason = error?.name === 'AbortError' ? 'timeout' : error?.code === 'blocked' ? 'blocked' : 'failed'
    return failedSiteCheck({ url: normalized.url.href, reason, checkedOn })
  }
}

export function siteCheckLeadSummary(siteCheck) {
  if (!siteCheck) return ''
  if (siteCheck.skipped) return 'Website: not provided.'
  if (!siteCheck.ok) return `Website: ${siteCheck.url || 'provided'}. ${siteCheck.summary || siteCheck.note}`
  return `Website: ${siteCheck.finalUrl || siteCheck.url}. ${siteCheck.summary}`
}
