import { useEffect } from 'react'
import { industryPageFromPath } from './lib/industry-pages'
import { captureAttribution } from './lib/utm'
import AuditPage from './pages/AuditPage'
import HomePage from './pages/HomePage'
import IndustryLandingPage from './pages/IndustryLandingPage'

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

  if (path === '/audit') return <AuditPage />
  if (industryPage) return <IndustryLandingPage page={industryPage} />
  return <HomePage />
}
