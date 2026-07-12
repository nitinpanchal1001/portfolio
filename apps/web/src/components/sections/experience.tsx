import { experience, profile } from "@portfolio/content";
import type { CSSProperties } from "react";

import { Reveal } from "@/components/motion/reveal";
import { MetricCounter } from "@/components/ui/metric-counter";
import { SectionHeading } from "@/components/ui/section-heading";
import { formatRange } from "@/lib/format";

/**
 * Experience as a system log: companies down a timeline rail, each
 * contribution a citable block with its metrics counting up on scroll.
 */
export function Experience() {
  const education = profile.blocks.find((b) => b.id === "profile-education");

  return (
    <section id="experience" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-24 sm:px-10">
      <SectionHeading
        eyebrow="02 · experience"
        title="Production, in production"
        description="Multi-tenant platforms, orchestration layers, and voice agents — running in front of real users."
      />

      <div className="space-y-16">
        {experience.map((job) => (
          <Reveal key={job.id} as="div">
            <div className="grid gap-6 md:grid-cols-[240px_1fr] md:gap-10">
              {/* company meta */}
              <div className="md:sticky md:top-24 md:self-start">
                <h3 className="skeu-emboss font-display text-xl font-semibold tracking-tight">
                  {job.company}
                </h3>
                <p className="mt-1 text-sm text-muted">{job.role}</p>
                <p className="mt-2 font-mono text-xs text-subtle">
                  {formatRange(job.start, job.end)}
                </p>
                <p className="font-mono text-xs text-subtle">{job.location}</p>
                {job.end === null && (
                  <span className="skeu-chip mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] text-success">
                    <span
                      className="skeu-led size-1.5"
                      style={{ "--led-color": "var(--success)" } as CSSProperties}
                    />{" "}
                    current
                  </span>
                )}
              </div>

              {/* contribution log */}
              <div className="space-y-6 border-l border-[var(--skeu-edge)] pl-6 shadow-[inset_1px_0_0_var(--skeu-hi)] sm:pl-8">
                {job.blocks.map((block) => (
                  <div key={block.id} data-cite-id={block.id} className="relative rounded-xl p-1">
                    <span className="skeu-chip absolute top-2.5 -left-[30px] size-[9px] rounded-full sm:-left-[38px]" />
                    <h4 className="text-sm font-medium">{block.title}</h4>
                    <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-subtle">
                      {block.body}
                    </p>
                    {block.metrics && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {block.metrics.map((m) => (
                          <span
                            key={m.label}
                            className="skeu-inset rounded-md px-2.5 py-1 font-mono text-[11px] text-muted"
                          >
                            <MetricCounter value={m.value} className="font-semibold text-accent" />{" "}
                            {m.label}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        ))}

        {education && (
          <Reveal>
            <div
              data-cite-id={education.id}
              className="grid gap-6 rounded-xl p-1 md:grid-cols-[240px_1fr] md:gap-10"
            >
              <div>
                <h3 className="skeu-emboss font-display text-xl font-semibold tracking-tight">
                  Education
                </h3>
              </div>
              <div className="border-l border-[var(--skeu-edge)] pl-6 shadow-[inset_1px_0_0_var(--skeu-hi)] sm:pl-8">
                <p className="max-w-2xl text-sm leading-relaxed text-subtle">{education.body}</p>
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
