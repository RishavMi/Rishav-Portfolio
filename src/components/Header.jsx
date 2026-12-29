import { useState } from 'react'
import { LINKEDIN_URL } from '../config'
import { navLinks } from '../data'
import AuditLink from './AuditLink'
import BookingLink from './BookingLink'
import { LinkedInIcon, MenuIcon } from './Icons'

function sectionHref(href, currentPath) {
  if (currentPath === '/') return href
  return `/${href}`
}

export default function Header({ currentPath = '/' }) {
  const [open, setOpen] = useState(false)

  function closeMenuAndScroll(event, href) {
    if (currentPath !== '/') return
    event.preventDefault()
    setOpen(false)
    window.requestAnimationFrame(() => {
      document.querySelector(href)?.scrollIntoView()
      window.history.replaceState(null, '', href)
    })
  }

  return (
    <header className="nav-blur sticky top-0 z-50 border-b border-[var(--color-line)]">
      <div className="container-site flex items-center justify-between gap-4 py-3.5">
        <a href="/" className="flex items-center gap-3 text-[var(--color-ink)] no-underline">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-navy)] font-serif text-sm tracking-wide text-[#f4f1ea]">
            RM
          </span>
          <span className="leading-tight">
            <span className="block font-semibold">Rishav Mishra</span>
            <span className="block text-sm text-[var(--color-muted)]">AI Adoption & Automation</span>
          </span>
        </a>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={sectionHref(link.href, currentPath)}
              className="text-[0.95rem] font-medium text-[var(--color-ink)] no-underline hover:text-[var(--color-accent)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-line)] text-[var(--color-navy)] hover:border-[var(--color-navy)]"
            aria-label="Rishav Mishra on LinkedIn"
          >
            <LinkedInIcon />
          </a>
          <BookingLink className="btn btn-secondary">Book a call</BookingLink>
          <AuditLink className="btn btn-primary">Free audit</AuditLink>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-line)] lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          <MenuIcon open={open} />
        </button>
      </div>

      {open && (
        <div id="mobile-nav" className="border-t border-[var(--color-line)] bg-[var(--color-surface)] lg:hidden">
          <nav className="container-site flex flex-col gap-1 py-4" aria-label="Mobile">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={sectionHref(link.href, currentPath)}
                className="rounded-lg px-2 py-2.5 font-medium text-[var(--color-ink)] no-underline"
                onClick={(event) => closeMenuAndScroll(event, link.href)}
              >
                {link.label}
              </a>
            ))}
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg px-2 py-2.5 font-medium text-[var(--color-ink)] no-underline"
            >
              <LinkedInIcon />
              LinkedIn
            </a>
            <AuditLink className="btn btn-primary mt-2" onClick={() => setOpen(false)}>
              Get your free AI automation audit
            </AuditLink>
            <BookingLink className="btn btn-secondary mt-2" onClick={() => setOpen(false)}>
              Book a call
            </BookingLink>
          </nav>
        </div>
      )}
    </header>
  )
}
