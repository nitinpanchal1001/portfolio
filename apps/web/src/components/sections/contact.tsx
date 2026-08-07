import { profile } from "@portfolio/content";

import { StatusStrip } from "@/components/layout/status-strip";
import { Reveal } from "@/components/motion/reveal";

export function Contact() {
  const contact = profile.blocks.find((b) => b.id === "profile-contact");

  return (
    <section
      id="contact"
      data-cite-id={contact?.id}
      className="mx-auto max-w-6xl scroll-mt-24 px-6 py-24 sm:px-10"
    >
      <Reveal>
        <div className="relative overflow-hidden rounded-lg border-2 border-ink bg-surface px-6 py-16 text-center shadow-brutal-lg sm:px-12 sm:py-20">
          {/* accent banner — flat, stamped */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-3 border-b-2 border-ink bg-accent-fill" />

          <p className="relative inline-block rounded-md border-2 border-ink bg-accent-fill px-2.5 py-1 font-mono text-xs tracking-[0.3em] text-ink uppercase shadow-brutal-sm">
            04 · contact
          </p>
          <h2 className="relative mt-4 font-display text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
            Building something with AI?
            <br />
            Let&apos;s talk systems.
          </h2>

          <div className="relative mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href={`mailto:${profile.email}`}
              className="rounded-md border-2 border-ink bg-accent-fill px-6 py-3 text-sm font-semibold text-ink shadow-brutal transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal-lg active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              {profile.email}
            </a>
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="rounded-md border-2 border-ink bg-surface px-5 py-3 font-mono text-xs font-semibold text-foreground shadow-brutal transition-all hover:-translate-y-0.5 hover:bg-accent-fill hover:text-ink active:translate-y-0.5 active:shadow-none"
            >
              github ↗
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              className="rounded-md border-2 border-ink bg-surface px-5 py-3 font-mono text-xs font-semibold text-foreground shadow-brutal transition-all hover:-translate-y-0.5 hover:bg-accent-fill hover:text-ink active:translate-y-0.5 active:shadow-none"
            >
              linkedin ↗
            </a>
          </div>
        </div>
      </Reveal>

      <footer className="mt-12 flex flex-col items-center justify-between gap-3 border-t-2 border-ink pt-6 font-mono text-[11px] text-subtle sm:flex-row">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <StatusStrip />
        <span>
          next.js · fastapi · designed as a system —{" "}
          <a href="/styleguide" className="transition-colors hover:text-accent">
            /styleguide
          </a>
        </span>
      </footer>
    </section>
  );
}
