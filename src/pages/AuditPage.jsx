import AuditQuiz from '../components/AuditQuiz'
import Footer from '../components/Footer'
import Header from '../components/Header'
import IndustryAuditLinks from '../components/IndustryAuditLinks'
import StickyCta from '../components/StickyCta'

export default function AuditPage() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header currentPath="/audit" />
      <main id="main" className="pb-24 lg:pb-0">
        <section className="container-site py-10 lg:py-14">
          <p className="eyebrow">Free AI automation audit</p>
          <h1 className="section-title mt-4 max-w-3xl text-[2.2rem] sm:text-5xl">
            See where time, leads, and daily work are slipping.
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-[var(--color-muted)]">
            Start with personal work or a business. Pick the closest industry, answer about nine short questions, then unlock a report on all seven areas. You can add more detail after that if you want a tighter score.
          </p>
          <div className="mx-auto mt-8 max-w-3xl">
            <AuditQuiz />
          </div>
          <IndustryAuditLinks className="mx-auto mt-10 max-w-3xl" />
        </section>
      </main>
      <Footer />
      <StickyCta showAudit={false} />
    </>
  )
}
