import { projects } from "@portfolio/content";
import type { Project } from "@portfolio/content";

import { Reveal } from "@/components/motion/reveal";
import { MetricCounter } from "@/components/ui/metric-counter";
import { SectionHeading } from "@/components/ui/section-heading";

/**
 * Projects rendered as their own architecture. The pipeline strip lights up
 * left-to-right on hover — the system "runs" when you touch it.
 */

function PipelineStrip({ stages }: { stages: string[] }) {
  return (
    <div
      className="flex flex-wrap items-center gap-y-2 overflow-x-auto pb-1"
      aria-label="Architecture pipeline"
    >
      {stages.map((stage, i) => (
        <span key={stage} className="flex items-center">
          <span
            style={{ transitionDelay: `${i * 70}ms` }}
            className="rounded-md border-2 border-ink bg-surface-raised px-2.5 py-1 font-mono text-[11px] whitespace-nowrap text-foreground transition-colors duration-300 group-hover:bg-accent-fill group-hover:text-ink"
          >
            {stage}
          </span>
          {i < stages.length - 1 && (
            <span
              style={{ transitionDelay: `${i * 70 + 35}ms` }}
              className="px-1.5 font-mono text-[11px] text-subtle transition-colors duration-300 group-hover:text-accent"
            >
              →
            </span>
          )}
        </span>
      ))}
    </div>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const [overview, ...details] = project.blocks;

  return (
    <Reveal>
      <article className="group rounded-lg border-2 border-ink bg-surface p-6 shadow-brutal transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal-lg sm:p-8">
        <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h3 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            {project.name}
          </h3>
          {project.links?.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-xs text-subtle transition-colors hover:text-accent"
            >
              {link.label} ↗
            </a>
          ))}
        </header>
        <p className="mt-2 max-w-2xl text-sm text-muted">{project.tagline}</p>

        {project.pipeline && (
          <div className="mt-6">
            <PipelineStrip stages={project.pipeline} />
          </div>
        )}

        {overview && (
          <div data-cite-id={overview.id} className="mt-6 rounded-xl p-1">
            <p className="max-w-3xl text-sm leading-relaxed text-muted">{overview.body}</p>
            {overview.metrics && (
              <div className="mt-4 flex flex-wrap gap-3">
                {overview.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-md border-2 border-ink bg-surface-raised px-3 py-2 shadow-brutal-sm"
                  >
                    <MetricCounter
                      value={m.value}
                      className="font-display text-lg font-semibold text-accent"
                    />
                    <p className="font-mono text-[10px] text-subtle">{m.label}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {details.length > 0 && (
          <div className="mt-6 grid gap-4 border-t-2 border-ink pt-6 sm:grid-cols-3">
            {details.map((block) => (
              <div key={block.id} data-cite-id={block.id} className="rounded-xl p-1">
                <h4 className="text-sm font-medium">
                  {block.title.replace(`${project.name} — `, "")}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-subtle">{block.body}</p>
                {block.metrics && (
                  <p className="mt-2 font-mono text-[11px] text-accent">
                    {block.metrics.map((m) => `${m.value} ${m.label}`).join(" · ")}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        <footer className="mt-6 flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full border-2 border-ink bg-surface-raised px-2.5 py-0.5 font-mono text-[10px] text-foreground"
            >
              {tech}
            </span>
          ))}
        </footer>
      </article>
    </Reveal>
  );
}

export function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-24 sm:px-10">
      <SectionHeading
        eyebrow="01 · projects"
        title="Systems, not demos"
        description="Each project is rendered as the architecture it actually runs on — hover a card to watch the pipeline fire."
      />
      <div className="space-y-8">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  );
}
