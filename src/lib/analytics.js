export function trackLeadEvent(name, params = {}) {
  if (typeof window === 'undefined') return
  if (typeof window.gtag !== 'function') return

  window.gtag('event', name, {
    event_category: 'lead',
    ...params,
  })
}
