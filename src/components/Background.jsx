import { LINKEDIN_URL } from '../config'
import { LinkedInIcon } from './Icons'

export default function Background() {
  return (
    <section className="border-y border-[var(--color-line)] bg-[var(--color-surface)]">
      <div className="container-site flex flex-col gap-3 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-[var(--color-muted)]">
          Career history, roles, and credentials live on LinkedIn.
        </p>
        <a
          href={LINKEDIN_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 font-semibold text-[var(--color-navy)] no-underline hover:text-[var(--color-accent)]"
        >
          <LinkedInIcon />
          View full background on LinkedIn
        </a>
      </div>
    </section>
  )
}
