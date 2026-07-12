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
            <div className="skeu-raised h-full rounded-xl p-5">
              <h3 className="skeu-etch font-mono text-xs tracking-[0.2em] text-accent uppercase">
                {group.category}
              </h3>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="skeu-chip-inset rounded-md px-2 py-0.5 font-mono text-[11px] text-muted"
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
