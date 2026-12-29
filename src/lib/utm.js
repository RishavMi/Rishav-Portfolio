const STORAGE_KEY = 'rm_attribution'

function readParams(search) {
  const params = new URLSearchParams(search)
  return {
    utmSource: params.get('utm_source') || '',
    utmMedium: params.get('utm_medium') || '',
    utmCampaign: params.get('utm_campaign') || '',
  }
}

export function captureAttribution() {
  if (typeof window === 'undefined') return getAttribution()

  const incoming = readParams(window.location.search)
  const existing = getAttribution()
  const next = {
    utmSource: incoming.utmSource || existing.utmSource || '',
    utmMedium: incoming.utmMedium || existing.utmMedium || '',
    utmCampaign: incoming.utmCampaign || existing.utmCampaign || '',
    referrer: existing.referrer || document.referrer || '',
    landingPage: existing.landingPage || `${window.location.pathname}${window.location.search}`,
  }

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Ignore private-mode storage failures.
  }

  return next
}

export function getAttribution() {
  if (typeof window === 'undefined') {
    return { utmSource: '', utmMedium: '', utmCampaign: '', referrer: '', landingPage: '' }
  }

  try {
    const stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null')
    if (stored && typeof stored === 'object') {
      return {
        utmSource: stored.utmSource || '',
        utmMedium: stored.utmMedium || '',
        utmCampaign: stored.utmCampaign || '',
        referrer: stored.referrer || '',
        landingPage: stored.landingPage || '',
      }
    }
  } catch {
    // Fall through to a fresh read.
  }

  return {
    ...readParams(window.location.search),
    referrer: document.referrer || '',
    landingPage: `${window.location.pathname}${window.location.search}`,
  }
}
