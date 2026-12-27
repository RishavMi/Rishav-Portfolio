import { faqs } from '../data'

export default function Faq() {
  return (
    <section id="faq" className="bg-[var(--color-surface)] py-16 lg:py-20">
      <div className="container-site">
        <p className="eyebrow">FAQ</p>
        <h2 className="section-title mt-3 max-w-3xl text-3xl sm:text-4xl">
          Practical answers before a discovery call.
        </h2>
        <p className="mt-4 max-w-2xl text-[var(--color-muted)]">
          Common questions about AI workflow automation, remote collaboration, and how an engagement starts.
        </p>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {faqs.map((item) => (
            <article key={item.question} className="card p-6">
              <h3 className="font-serif text-2xl tracking-tight">{item.question}</h3>
              <p className="mt-3 text-[var(--color-muted)]">{item.answer}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
