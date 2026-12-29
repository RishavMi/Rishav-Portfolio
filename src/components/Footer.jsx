import { CONTACT_EMAIL, LINKEDIN_URL } from '../config'
import { INDUSTRY_PAGES } from '../lib/industry-pages'
import AuditLink from './AuditLink'
import BookingLink from './BookingLink'
import { LinkedInIcon } from './Icons'

export default function Footer() {
  return (
    <footer className="bg-[var(--color-navy)] text-[#f4f1ea]">
      <div className="container-site grid gap-8 py-12 md:grid-cols-[1.2fr_0.8fr] md:items-end">
        <div>
          <p className="font-serif text-3xl tracking-tight">Rishav Mishra</p>
          <p className="mt-3 max-w-xl text-white/70">
            Practical AI adoption, workflow automation, and digital systems for individuals, founders, and small businesses worldwide.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <AuditLink className="btn btn-light">Get your free AI automation audit</AuditLink>
            <BookingLink className="btn border-white/20 text-white hover:border-white">Book a call</BookingLink>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn border-white/20 text-white hover:border-white"
            >
              <LinkedInIcon />
              View full background on LinkedIn
            </a>
          </div>
        </div>
        <div className="text-sm text-white/70 md:text-right">
          <a className="text-white no-underline" href="/audit">
            Free AI automation audit
          </a>
          <p className="mt-4 font-semibold text-white">Audits by industry</p>
          <ul className="mt-2 grid gap-1.5">
            {INDUSTRY_PAGES.map((page) => (
              <li key={page.slug}>
                <a className="text-white no-underline" href={page.path}>
                  {page.navLabel}
                </a>
              </li>
            ))}
          </ul>
          <a className="mt-3 block text-white no-underline" href="/#faq">
            FAQ
          </a>
          <a className="mt-3 block text-white no-underline" href="/privacy">
            Privacy
          </a>
          <a className="mt-3 block text-white no-underline" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
          <p className="mt-3">© 2026 Rishav Mishra. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
