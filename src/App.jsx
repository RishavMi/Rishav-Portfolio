import { useEffect } from 'react'
import CookieBanner from './components/CookieBanner'
import { industryPageFromPath } from './lib/industry-pages'
import { captureAttribution } from './lib/utm'
import AuditPage from './pages/AuditPage'
import HomePage from './pages/HomePage'
import IndustryLandingPage from './pages/IndustryLandingPage'
import PrivacyPage from './pages/PrivacyPage'

function normalizePath(url) {
  const path = (url || '/').split('?')[0].replace(/\/$/, '')
  return path || '/'
}

export default function App({ url } = {}) {
  const path = normalizePath(url || (typeof window !== 'undefined' ? window.location.pathname : '/'))
  const industryPage = industryPageFromPath(path)

  useEffect(() => {
    captureAttribution()
  }, [])

  let page = <HomePage />
  if (path === '/audit') page = <AuditPage />
  else if (path === '/privacy') page = <PrivacyPage />
  else if (industryPage) page = <IndustryLandingPage page={industryPage} />

  return (
    <>
      {page}
      <CookieBanner />
    </>
  )
}
