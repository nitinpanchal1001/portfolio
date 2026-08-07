import { skills, skillsBlock } from "@portfolio/content";

import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

export function Skills() {
  return (
    <section
      id="skills"
      data-cite-id={skillsBlock.id}
      className="mx-auto max-w-6xl scroll-mt-24 px-6 py-24 sm:px-10"
    >
      <SectionHeading
        eyebrow="03 · skills"
        title="The toolbox"
        description="AI-first, full-stack, cloud-deployed."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((group, i) => (
          <Reveal key={group.id} delay={i * 0.04}>
            <div className="h-full rounded-lg border-2 border-ink bg-surface p-5 shadow-brutal transition-all hover:-translate-y-0.5 hover:shadow-brutal-lg">
              <h3 className="inline-block rounded border-2 border-ink bg-accent-fill px-1.5 py-0.5 font-mono text-xs tracking-[0.2em] text-ink uppercase">
                {group.category}
              </h3>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-md border-2 border-ink bg-surface-raised px-2 py-0.5 font-mono text-[11px] text-foreground"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
