"use client";

import { type CSSProperties, useEffect, useState } from "react";

import { API_URL } from "@/lib/chat/client";

/** Live service stats in the footer — small, honest, mono. Renders nothing
 * until the API answers, so a sleeping backend never breaks the page. */

interface Stats {
  requests_served: number;
  p50_latency_ms: number | null;
}

export function StatusStrip() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_URL}/stats`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => !cancelled && data && setStats(data))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!stats) return null;

  return (
    <span className="flex items-center gap-3">
      <span className="flex items-center gap-1.5">
        <span
          className="skeu-led size-1.5"
          style={{ "--led-color": "var(--success)" } as CSSProperties}
        />
        agent online
      </span>
      <span>{stats.requests_served} answers served</span>
      {stats.p50_latency_ms !== null && <span>p50 {stats.p50_latency_ms}ms</span>}
    </span>
  );
}
