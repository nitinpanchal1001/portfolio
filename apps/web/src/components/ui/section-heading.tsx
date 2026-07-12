import { Reveal } from "@/components/motion/reveal";

interface SectionHeadingProps {
  /** Mono eyebrow, e.g. "01 · projects" */
  eyebrow: string;
  title: string;
  description?: string;
}

export function SectionHeading({ eyebrow, title, description }: SectionHeadingProps) {
  return (
    <Reveal className="mb-12 max-w-2xl">
      <p className="mb-4 inline-block rounded-md border-2 border-ink bg-accent-fill px-2.5 py-1 font-mono text-xs tracking-[0.3em] text-ink uppercase shadow-brutal-sm">
        {eyebrow}
      </p>
      <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-5xl">{title}</h2>
      {description ? (
        <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">{description}</p>
      ) : null}
    </Reveal>
  );
}
