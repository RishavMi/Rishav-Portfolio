import { projects } from '../data'
import ProjectPreview from './ProjectPreview'

export default function Work() {
  return (
    <section id="work" className="bg-[var(--color-paper)] py-16 lg:py-20">
      <div className="container-site">
        <p className="eyebrow">Case studies</p>
        <h2 className="section-title mt-3 max-w-3xl text-3xl sm:text-4xl">Shipped products, framed around the operating problem.</h2>
        <p className="mt-4 max-w-2xl text-[var(--color-muted)]">
          Each case study covers the problem, the solution, and the outcome. Previews are structured interface mockups of the shipped product.
        </p>
        <div className="mt-10 space-y-8">
          {projects.map((project, index) => (
            <article key={project.id} className="card grid gap-6 p-5 lg:grid-cols-2 lg:items-center lg:p-7">
              <div className={index % 2 === 1 ? 'lg:order-2' : ''}>
                <ProjectPreview type={project.preview} />
              </div>
              <div className={index % 2 === 1 ? 'lg:order-1' : ''}>
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--color-accent)]">{project.eyebrow}</p>
                <h3 className="mt-2 font-serif text-3xl tracking-tight">{project.title}</h3>
                <div className="mt-4 space-y-3">
                  <p>
                    <span className="font-semibold">Problem. </span>
                    <span className="text-[var(--color-muted)]">{project.problem}</span>
                  </p>
                  <p>
                    <span className="font-semibold">Solution. </span>
                    <span className="text-[var(--color-muted)]">{project.solution}</span>
                  </p>
                  <p>
                    <span className="font-semibold">Outcome. </span>
                    <span className="text-[var(--color-muted)]">{project.outcome}</span>
                  </p>
                </div>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {project.stack.map((item) => (
                    <li key={item} className="rounded-full border border-[var(--color-line)] px-3 py-1 text-sm">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
