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
      <p className="skeu-etch mb-3 font-mono text-xs tracking-[0.3em] text-accent uppercase">
        {eyebrow}
      </p>
      <h2 className="skeu-emboss font-display text-3xl font-semibold tracking-tight sm:text-5xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">{description}</p>
      ) : null}
    </Reveal>
  );
}
