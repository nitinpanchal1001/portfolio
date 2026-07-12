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
        <div className="skeu-raised relative overflow-hidden rounded-3xl px-6 py-16 text-center sm:px-12 sm:py-20">
          {/* accent bloom */}
          <div className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-48 w-2/3 rounded-full bg-accent-dim blur-3xl" />

          <p className="skeu-etch relative font-mono text-xs tracking-[0.3em] text-accent uppercase">
            04 · contact
          </p>
          <h2 className="skeu-emboss relative mt-4 font-display text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
            Building something with AI?
            <br />
            Let&apos;s talk systems.
          </h2>

          <div className="relative mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href={`mailto:${profile.email}`}
              className="skeu-btn-accent rounded-full px-6 py-3 text-sm font-medium"
            >
              {profile.email}
            </a>
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="skeu-btn rounded-full px-5 py-3 font-mono text-xs hover:text-accent"
            >
              github ↗
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              className="skeu-btn rounded-full px-5 py-3 font-mono text-xs hover:text-accent"
            >
              linkedin ↗
            </a>
          </div>
        </div>
      </Reveal>

      <footer className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[var(--skeu-edge)] pt-6 font-mono text-[11px] text-subtle shadow-[inset_0_1px_0_var(--skeu-hi)] sm:flex-row">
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
