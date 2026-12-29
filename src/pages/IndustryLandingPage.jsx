import { useEffect } from 'react'
import Footer from '../components/Footer'
import Header from '../components/Header'
import IndustryAuditLinks from '../components/IndustryAuditLinks'
import StickyCta from '../components/StickyCta'

function setMeta(selector, attribute, value) {
  const node = document.querySelector(selector)
  if (node) node.setAttribute(attribute, value)
}

export default function IndustryLandingPage({ page }) {
  useEffect(() => {
    document.title = page.seo_title
    setMeta('meta[name="description"]', 'content', page.meta_description)
    setMeta('link[rel="canonical"]', 'href', page.canonical)
    setMeta('meta[property="og:url"]', 'content', page.canonical)
    setMeta('meta[property="og:title"]', 'content', page.seo_title)
    setMeta('meta[property="og:description"]', 'content', page.meta_description)
    setMeta('meta[name="twitter:title"]', 'content', page.seo_title)
    setMeta('meta[name="twitter:description"]', 'content', page.meta_description)
  }, [page])

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header currentPath={page.path} />
      <main id="main" className="pb-24 lg:pb-0">
        <section className="container-site py-10 lg:py-16">
          <p className="eyebrow">Free AI automation audit</p>
          <h1 className="section-title mt-4 max-w-3xl text-[2.2rem] sm:text-5xl">{page.h1}</h1>
          <p className="mt-4 max-w-2xl text-lg text-[var(--color-muted)]">{page.subhead}</p>
          <div className="mt-8">
            <a className="btn btn-primary" href={page.auditHref}>
              {page.cta.label}
            </a>
          </div>
        </section>

        <section className="bg-[var(--color-surface)] py-16 lg:py-20">
          <div className="container-site">
            <h2 className="section-title max-w-3xl text-3xl sm:text-4xl">Where manual work builds up</h2>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              {page.pain_points.map((item) => (
                <article key={item.title} className="card p-6">
                  <h3 className="font-serif text-2xl tracking-tight">{item.title}</h3>
                  <p className="mt-3 text-[var(--color-muted)]">{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="container-site py-16 lg:py-20">
          <h2 className="section-title max-w-3xl text-3xl sm:text-4xl">Example automations</h2>
          <div className="mt-10 grid gap-5">
            {page.automations.map((item) => (
              <article key={item.name} className="card p-6 sm:p-7">
                <h3 className="font-serif text-2xl tracking-tight">{item.name}</h3>
                <p className="mt-4">
                  <span className="font-semibold">Trigger:</span> {item.trigger}
                </p>
                <p className="mt-3">
                  <span className="font-semibold">Tools:</span> {item.tools.join(', ')}
                </p>
                <ol className="mt-4 list-decimal space-y-2 pl-5 text-[var(--color-muted)]">
                  {item.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                <p className="mt-4">
                  <span className="font-semibold">Work removed:</span> {item.removes}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-[var(--color-surface)] py-16 lg:py-20">
          <div className="container-site">
            <h2 className="section-title max-w-3xl text-3xl sm:text-4xl">What the audit checks</h2>
            <ul className="mt-8 grid gap-3">
              {page.audit_checks.map((item) => (
                <li key={item} className="card px-5 py-4">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="container-site py-16 lg:py-20">
          <h2 className="section-title max-w-3xl text-3xl sm:text-4xl">Frequently asked questions</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {page.faqs.map((item) => (
              <article key={item.question} className="card p-6">
                <h3 className="font-serif text-2xl tracking-tight">{item.question}</h3>
                <p className="mt-3 text-[var(--color-muted)]">{item.answer}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-[var(--color-navy)] py-16 text-[#f4f1ea] lg:py-20">
          <div className="container-site max-w-3xl">
            <h2 className="font-serif text-3xl tracking-tight text-[#f4f1ea] sm:text-4xl">{page.cta.line}</h2>
            <div className="mt-8">
              <a className="btn btn-light" href={page.auditHref}>
                {page.cta.label}
              </a>
            </div>
          </div>
        </section>

        <section className="container-site py-12">
          <IndustryAuditLinks />
        </section>
      </main>
      <Footer />
      <StickyCta auditHref={page.auditHref} />
    </>
  )
}
