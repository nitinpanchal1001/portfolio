import { profile } from "@portfolio/content";

import { NodeMesh } from "@/components/hero/node-mesh";
import { PromptTeaser } from "@/components/hero/prompt-teaser";
import { Reveal } from "@/components/motion/reveal";

export function Hero() {
  return (
    <section
      data-cite-id="profile-summary"
      className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-6"
    >
      <NodeMesh className="absolute inset-0 size-full" />
      {/* readability veil over the mesh */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,var(--bg)_85%)]" />

      <div className="relative z-10 flex max-w-3xl flex-col items-center text-center">
        <Reveal>
          <p className="mb-5 font-mono text-xs tracking-[0.32em] text-accent uppercase">
            {profile.role} · {profile.location}
          </p>
        </Reveal>

        <Reveal delay={0.08}>
          <h1 className="skeu-emboss font-display text-5xl font-semibold tracking-tight text-balance sm:text-7xl md:text-8xl">
            {profile.name}
          </h1>
        </Reveal>

        <Reveal delay={0.16}>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted text-pretty sm:text-lg">
            {profile.tagline}
          </p>
        </Reveal>

        <Reveal delay={0.26} className="mt-10 flex w-full justify-center">
          <PromptTeaser />
        </Reveal>
      </div>

      {/* scroll hint */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 font-mono text-[10px] tracking-[0.3em] text-subtle uppercase">
        scroll
        <span className="mx-auto mt-2 block h-8 w-px animate-pulse bg-gradient-to-b from-subtle to-transparent" />
      </div>
    </section>
  );
}
