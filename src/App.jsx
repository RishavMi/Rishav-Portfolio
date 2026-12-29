import { useEffect } from 'react'
import { captureAttribution } from './lib/utm'
import AuditPage from './pages/AuditPage'
import HomePage from './pages/HomePage'

function normalizePath(url) {
  const path = (url || '/').split('?')[0].replace(/\/$/, '')
  return path || '/'
}

export default function App({ url } = {}) {
  const path = normalizePath(url || (typeof window !== 'undefined' ? window.location.pathname : '/'))

  useEffect(() => {
    captureAttribution()
  }, [])

  if (path === '/audit') return <AuditPage />
  return <HomePage />
}
