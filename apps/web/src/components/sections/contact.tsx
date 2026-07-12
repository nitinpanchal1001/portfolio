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
        <div className="relative overflow-hidden rounded-3xl border border-border-subtle bg-surface px-6 py-16 text-center sm:px-12 sm:py-20">
          {/* accent bloom */}
          <div className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-48 w-2/3 rounded-full bg-accent-dim blur-3xl" />

          <p className="relative font-mono text-xs tracking-[0.3em] text-accent uppercase">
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
              className="rounded-full bg-accent px-6 py-3 text-sm font-medium text-background transition-transform hover:scale-[1.03] active:scale-[0.98]"
            >
              {profile.email}
            </a>
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-border-strong px-5 py-3 font-mono text-xs text-muted transition-colors hover:border-accent hover:text-accent"
            >
              github ↗
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-border-strong px-5 py-3 font-mono text-xs text-muted transition-colors hover:border-accent hover:text-accent"
            >
              linkedin ↗
            </a>
          </div>
        </div>
      </Reveal>

      <footer className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border-subtle pt-6 font-mono text-[11px] text-subtle sm:flex-row">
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
