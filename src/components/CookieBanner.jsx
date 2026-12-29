import { useEffect, useState } from 'react'
import { acceptAnalytics, declineAnalytics, getStoredConsent } from '../lib/analytics'

export default function CookieBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setVisible(getStoredConsent() == null)
  }, [])

  if (!visible) return null

  function choose(accepted) {
    if (accepted) acceptAnalytics()
    else declineAnalytics()
    setVisible(false)
  }

  return (
    <div className="cookie-banner" role="dialog" aria-labelledby="cookie-banner-title" aria-describedby="cookie-banner-copy">
      <p id="cookie-banner-title" className="font-semibold text-[var(--color-ink)]">
        Analytics cookies
      </p>
      <p id="cookie-banner-copy" className="mt-1 text-sm text-[var(--color-muted)]">
        Optional cookies help see which pages lead to enquiries. They stay off unless you accept.{' '}
        <a className="font-semibold text-[var(--color-navy)]" href="/privacy">
          Privacy
        </a>
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary min-h-10 px-4 text-sm" onClick={() => choose(true)}>
          Accept
        </button>
        <button type="button" className="btn btn-secondary min-h-10 px-4 text-sm" onClick={() => choose(false)}>
          Decline
        </button>
      </div>
    </div>
  )
}
