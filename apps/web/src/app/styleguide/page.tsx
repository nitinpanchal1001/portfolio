import type { Metadata } from "next";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { CitePulseDemo } from "@/components/styleguide/cite-pulse-demo";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export const metadata: Metadata = {
  title: "Styleguide",
  robots: { index: false },
};

const colorTokens = [
  { name: "background", cls: "bg-background border border-border-strong" },
  { name: "surface", cls: "bg-surface border border-border-subtle" },
  { name: "surface-raised", cls: "bg-surface-raised border border-border-subtle" },
  { name: "foreground", cls: "bg-foreground" },
  { name: "muted", cls: "bg-muted" },
  { name: "subtle", cls: "bg-subtle" },
  { name: "accent", cls: "bg-accent" },
  { name: "accent-strong", cls: "bg-accent-strong" },
  { name: "accent-dim", cls: "bg-accent-dim border border-border-subtle" },
  { name: "success", cls: "bg-success" },
  { name: "warning", cls: "bg-warning" },
  { name: "danger", cls: "bg-danger" },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Reveal as="section" className="space-y-6">
      <h2 className="border-b border-border-subtle pb-2 font-mono text-xs tracking-[0.25em] text-subtle uppercase">
        {title}
      </h2>
      {children}
    </Reveal>
  );
}

export default function Styleguide() {
  return (
    <main className="mx-auto max-w-4xl space-y-20 px-6 py-16 sm:px-10">
      <header className="flex items-start justify-between">
        <div>
          <p className="mb-2 font-mono text-xs tracking-[0.3em] text-accent uppercase">
            design system
          </p>
          <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Styleguide
          </h1>
          <p className="mt-3 max-w-lg text-sm text-muted">
            The visual language: a quiet near-black canvas where the accent marks the places the AI
            touches the page. Toggle the theme — every token adapts.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <Section title="Color tokens">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {colorTokens.map((token) => (
            <div key={token.name} className="space-y-2">
              <div className={`h-16 rounded-lg ${token.cls}`} />
              <p className="font-mono text-xs text-muted">{token.name}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Typography">
        <div className="space-y-8">
          <div>
            <p className="mb-2 font-mono text-xs text-subtle">display / Clash Display</p>
            <p className="font-display text-6xl font-semibold tracking-tight">Systems that ship</p>
            <p className="font-display mt-2 text-3xl font-medium text-muted">
              Grounded answers, cited sources
            </p>
          </div>
          <div>
            <p className="mb-2 font-mono text-xs text-subtle">body / Inter</p>
            <p className="max-w-xl leading-relaxed">
              Built a model-orchestration layer routing inference across 4 LLM providers based on
              task type, latency SLA, and cost constraints — engineered to cut inference spend by
              tiering requests.
            </p>
          </div>
          <div>
            <p className="mb-2 font-mono text-xs text-subtle">system / JetBrains Mono</p>
            <p className="font-mono text-sm text-muted">
              ⚡ haiku-4.5 · simple lookup · 340ms · $0.0004
            </p>
          </div>
        </div>
      </Section>

      <Section title="System voice — badges & metrics">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-accent/40 bg-accent-dim px-3 py-1 font-mono text-xs text-accent">
            ⚡ routed · haiku
          </span>
          <span className="rounded-full border border-border-subtle bg-surface px-3 py-1 font-mono text-xs text-muted">
            RAG · top-5
          </span>
          <span className="rounded-full border border-success/40 px-3 py-1 font-mono text-xs text-success">
            ● online
          </span>
          <span className="rounded-full border border-border-subtle bg-surface px-3 py-1 font-mono text-xs text-muted">
            ~800ms p50
          </span>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { value: "600+", label: "users in prod" },
            { value: "-40%", label: "inference spend" },
            { value: "~99%", label: "task reliability" },
            { value: "+35%", label: "detection precision" },
          ].map((m) => (
            <div key={m.label} className="rounded-xl border border-border-subtle bg-surface p-4">
              <p className="font-display text-2xl font-semibold text-accent">{m.value}</p>
              <p className="mt-1 font-mono text-xs text-subtle">{m.label}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Citation illumination">
        <p className="max-w-lg text-sm text-muted">
          The signature interaction: clicking a citation in the chat illuminates the source section
          on the page. Same keyframes, same tokens, both themes.
        </p>
        <CitePulseDemo />
      </Section>

      <Section title="Surfaces & depth">
        <div className="rounded-2xl border border-border-subtle bg-surface p-6">
          <p className="font-mono text-xs text-subtle">surface</p>
          <div className="mt-4 rounded-xl border border-border-subtle bg-surface-raised p-6">
            <p className="font-mono text-xs text-subtle">surface-raised</p>
            <div className="mt-4 rounded-lg border border-accent/30 bg-accent-dim p-4 shadow-[0_0_24px_-8px_var(--glow)]">
              <p className="font-mono text-xs text-accent">accent-dim + glow — AI-touched</p>
            </div>
          </div>
        </div>
      </Section>

      <footer className="border-t border-border-subtle pt-6">
        <Link
          href="/"
          className="font-mono text-xs text-subtle transition-colors hover:text-accent"
        >
          ← back to /
        </Link>
      </footer>
    </main>
  );
}
