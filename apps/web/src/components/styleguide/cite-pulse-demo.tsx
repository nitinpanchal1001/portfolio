"use client";

import { useRef } from "react";

/**
 * Demo of the citation illumination effect — the same mechanism the chat's
 * citation engine will use in Phase 3: add `.cite-highlight` to an element
 * carrying `data-cite-id`, remove it when the animation ends.
 */
export function CitePulseDemo() {
  const targetRef = useRef<HTMLDivElement>(null);

  function illuminate() {
    const el = targetRef.current;
    if (!el) return;
    el.classList.remove("cite-highlight");
    // restart the animation even on rapid re-clicks
    void el.offsetWidth;
    el.classList.add("cite-highlight");
  }

  return (
    <div className="space-y-4">
      <div
        ref={targetRef}
        data-cite-id="styleguide-demo"
        onAnimationEnd={(e) => e.currentTarget.classList.remove("cite-highlight")}
        className="rounded-xl border border-border-subtle bg-surface p-5"
      >
        <p className="font-display text-lg font-medium">Themis — RAG Engine</p>
        <p className="mt-1 text-sm text-muted">
          Qdrant + 1536-dim embeddings, top-5 retrieval per chunk. Detection precision +35%.
        </p>
      </div>
      <button
        type="button"
        onClick={illuminate}
        className="rounded-full border border-accent/40 bg-accent-dim px-4 py-2 font-mono text-xs text-accent transition-colors hover:border-accent"
      >
        ⁽¹⁾ simulate citation click
      </button>
    </div>
  );
}
