import type { PortfolioProject } from "../api/types";

export function ProjectCards({ projects }: { projects: PortfolioProject[] }) {
  if (!projects.length) return null;

  return (
    <section aria-label="Relevant portfolio projects" className="mt-3 grid gap-3 sm:grid-cols-2">
      {projects.map((project) => (
        <article key={project.id} className="rounded-2xl border border-indigo-400/20 bg-slate-900/80 p-4 shadow-lg shadow-black/10">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-indigo-300">{project.category}</p>
              <h3 className="mt-1 text-base font-semibold text-slate-100">{project.name}</h3>
            </div>
            <span className="shrink-0 rounded-full border border-white/10 px-2 py-1 text-[10px] text-slate-300">{project.status}</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">{project.description}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.technologies.map((technology) => (
              <span key={technology} className="rounded-full bg-white/[0.06] px-2 py-1 text-[11px] text-slate-300">{technology}</span>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
            <a href={project.github_url} target="_blank" rel="noreferrer" className="text-indigo-300 underline-offset-4 hover:underline">GitHub repository ↗</a>
            {project.demo_url && <a href={project.demo_url} target="_blank" rel="noreferrer" className="text-indigo-300 underline-offset-4 hover:underline">Live demo ↗</a>}
            {project.related_urls?.map((related) => (
              <a key={related.url} href={related.url} target="_blank" rel="noreferrer" className="text-indigo-300 underline-offset-4 hover:underline">{related.label} ↗</a>
            ))}
          </div>
        </article>
      ))}
    </section>
  );
}
