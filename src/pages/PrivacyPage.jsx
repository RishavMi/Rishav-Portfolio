import { CONTACT_EMAIL } from '../config'
import Footer from '../components/Footer'
import Header from '../components/Header'
import StickyCta from '../components/StickyCta'

export default function PrivacyPage() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header currentPath="/privacy" />
      <main id="main" className="pb-24 lg:pb-0">
        <section className="container-site py-10 lg:py-16">
          <p className="eyebrow">Privacy</p>
          <h1 className="section-title mt-4 max-w-3xl text-[2.2rem] sm:text-5xl">What this site collects</h1>
          <p className="mt-4 max-w-2xl text-lg text-[var(--color-muted)]">
            This page explains the information rishavmishra.com collects and how it is used. The contact for privacy questions is{' '}
            <a className="font-semibold text-[var(--color-navy)]" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
            .
          </p>

          <div className="mt-10 grid max-w-3xl gap-5">
            <article className="card p-6">
              <h2 className="font-serif text-2xl tracking-tight">Enquiry and audit forms</h2>
              <p className="mt-3 text-[var(--color-muted)]">
                If you send an enquiry, you share your name, email, and a short note about the task that takes most of your time. You can add optional details such as a phone number, company, or website.
              </p>
              <p className="mt-3 text-[var(--color-muted)]">
                If you unlock an audit report, you share your name and email, and a business name when the audit is for a business. The audit also uses the answers you give in the quiz so the report can be prepared.
              </p>
              <p className="mt-3 text-[var(--color-muted)]">
                This information is used to reply to you and, for the audit, to email the report. It is not sold.
              </p>
            </article>

            <article className="card p-6">
              <h2 className="font-serif text-2xl tracking-tight">Analytics cookies</h2>
              <p className="mt-3 text-[var(--color-muted)]">
                With your consent, the site uses Google Analytics to understand visits and which pages lead to enquiries or completed audits. Analytics cookies stay off until you accept them. You can decline, and the site still works.
              </p>
              <p className="mt-3 text-[var(--color-muted)]">
                Analytics events do not include your name, email, phone, company, website, form messages, or audit answers.
              </p>
            </article>

            <article className="card p-6">
              <h2 className="font-serif text-2xl tracking-tight">Contact</h2>
              <p className="mt-3 text-[var(--color-muted)]">
                Questions about this page can be sent to{' '}
                <a className="font-semibold text-[var(--color-navy)]" href={`mailto:${CONTACT_EMAIL}`}>
                  {CONTACT_EMAIL}
                </a>
                .
              </p>
            </article>
          </div>
        </section>
      </main>
      <Footer />
      <StickyCta />
    </>
  )
}
