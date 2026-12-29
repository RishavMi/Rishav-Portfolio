import { INDUSTRY_PAGES } from '../lib/industry-pages'

export default function IndustryAuditLinks({ heading = 'Audits by industry', className = '' }) {
  return (
    <nav className={className} aria-label={heading}>
      <p className="text-sm font-semibold">{heading}</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {INDUSTRY_PAGES.map((page) => (
          <li key={page.slug}>
            <a className="text-[var(--color-ink)] no-underline hover:text-[var(--color-accent)]" href={page.path}>
              {page.navLabel}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
