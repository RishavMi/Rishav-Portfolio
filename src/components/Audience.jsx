import { audiences } from '../data'

export default function Audience() {
  return (
    <section className="container-site py-16 lg:py-20">
      <p className="eyebrow">Who this is for</p>
      <h2 className="section-title mt-3 max-w-2xl text-3xl sm:text-4xl">Built for people who need AI and automation to save real time.</h2>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {audiences.map((item) => (
          <article key={item.title} className="card p-6">
            <h3 className="font-serif text-2xl tracking-tight">{item.title}</h3>
            <p className="mt-3 text-[var(--color-muted)]">{item.copy}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
