const MEASUREMENT_ID = 'G-52GPE3353Y'
const CONSENT_KEY = 'rm_analytics_consent'
const PROD_HOSTS = new Set(['rishavmishra.com', 'www.rishavmishra.com'])

const DENIED_CONSENT = {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
}

function canUseDom() {
  return typeof window !== 'undefined' && typeof document !== 'undefined'
}

export function isProductionAnalyticsHost(hostname = canUseDom() ? window.location.hostname : '') {
  return PROD_HOSTS.has(hostname)
}

export function getStoredConsent() {
  if (!canUseDom()) return null
  try {
    const value = window.localStorage.getItem(CONSENT_KEY)
    return value === 'granted' || value === 'denied' ? value : null
  } catch {
    return null
  }
}

function storeConsent(value) {
  try {
    window.localStorage.setItem(CONSENT_KEY, value)
  } catch {
    // Private mode can block storage. The in-memory choice still applies for this visit.
  }
}

function ensureGtag() {
  window.dataLayer = window.dataLayer || []
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments)
    }
  }
}

function updateConsent(granted) {
  if (!canUseDom()) return
  ensureGtag()
  window.gtag('consent', 'update', {
    ...DENIED_CONSENT,
    analytics_storage: granted ? 'granted' : 'denied',
  })
}

function currentPagePath() {
  return `${window.location.pathname}${window.location.search}`
}

function sendPageView() {
  if (!window.__rmGaLoaded || typeof window.gtag !== 'function') return
  const pagePath = currentPagePath()
  if (window.__rmGaLastPath === pagePath) return
  window.__rmGaLastPath = pagePath
  window.gtag('event', 'page_view', {
    page_title: document.title,
    page_location: window.location.href,
    page_path: pagePath,
  })
}

function watchSpaNavigations() {
  if (window.__rmGaWatchingSpa) return
  window.__rmGaWatchingSpa = true

  const wrap = (method) => {
    const original = window.history[method]
    window.history[method] = function wrappedHistoryMethod() {
      const result = original.apply(this, arguments)
      window.dispatchEvent(new Event('rm:locationchange'))
      return result
    }
  }

  wrap('pushState')
  wrap('replaceState')
  window.addEventListener('popstate', () => window.dispatchEvent(new Event('rm:locationchange')))
  window.addEventListener('rm:locationchange', sendPageView)
}

export function loadAnalytics() {
  if (!canUseDom()) return
  if (!isProductionAnalyticsHost()) return
  if (getStoredConsent() !== 'granted') return

  ensureGtag()
  updateConsent(true)

  if (window.__rmGaLoaded) {
    watchSpaNavigations()
    return
  }
  window.__rmGaLoaded = true
  window.__rmGaLastPath = currentPagePath()

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`
  document.head.appendChild(script)

  window.gtag('js', new Date())
  window.gtag('config', MEASUREMENT_ID, { send_page_view: true })
  watchSpaNavigations()
}

export function acceptAnalytics() {
  if (!canUseDom()) return
  storeConsent('granted')
  loadAnalytics()
}

export function declineAnalytics() {
  if (!canUseDom()) return
  storeConsent('denied')
  updateConsent(false)
}

export function initAnalytics() {
  if (!canUseDom()) return
  ensureGtag()
  if (!window.__rmConsentDefaulted) {
    window.__rmConsentDefaulted = true
    window.gtag('consent', 'default', {
      ...DENIED_CONSENT,
      wait_for_update: 500,
    })
  }
  if (getStoredConsent() === 'granted') loadAnalytics()
}

function hasAnalytics() {
  return canUseDom() && window.__rmGaLoaded && typeof window.gtag === 'function' && getStoredConsent() === 'granted'
}

export function trackEvent(name, params = {}) {
  if (!hasAnalytics()) return
  window.gtag('event', name, params)
}

export function trackLeadConversion(fields = {}) {
  const stage = fields.stage || 'initial'
  const source = fields.source === 'audit' ? 'audit' : 'contact'

  if (stage === 'followup') {
    trackEvent('lead_followup', { lead_source: source })
    return
  }

  if (source === 'audit') {
    const industry = fields.answers?.industry || (fields.answers?.path === 'personal' ? 'personal' : '')
    const params = { lead_source: 'audit' }
    if (industry) params.industry = industry
    trackEvent('audit_complete', params)
    return
  }

  trackEvent('generate_lead', { lead_source: 'contact' })
}

export function trackReportDownload(answers = {}) {
  const industry = answers.industry || (answers.path === 'personal' ? 'personal' : '')
  const params = { lead_source: 'audit' }
  if (industry) params.industry = industry
  trackEvent('report_download', params)
}
