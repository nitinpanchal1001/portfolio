"use client";

import { motion } from "motion/react";

/**
 * The visual of grounding: a thin accent thread drawn from the citation chip
 * to the illuminated section, then gone. Pure decoration — pointer-events
 * none, skipped entirely under prefers-reduced-motion (caller's job).
 */

export interface BeamCoords {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export function CiteBeam({ beam }: { beam: BeamCoords }) {
  // Gentle curve: control point pulled toward the horizontal midpoint.
  const cx = (beam.x1 + beam.x2) / 2;
  const path = `M ${beam.x1} ${beam.y1} Q ${cx} ${beam.y1}, ${beam.x2} ${beam.y2}`;

  return (
    <svg
      className="pointer-events-none fixed inset-0 z-[70] h-full w-full"
      aria-hidden
      style={{ overflow: "visible" }}
    >
      <motion.path
        d={path}
        fill="none"
        stroke="var(--accent)"
        strokeWidth={1.5}
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0.9 }}
        animate={{ pathLength: 1, opacity: [0.9, 0.9, 0] }}
        transition={{
          pathLength: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
          opacity: { duration: 1.2, times: [0, 0.6, 1] },
        }}
        style={{ filter: "drop-shadow(0 0 6px var(--glow))" }}
      />
    </svg>
  );
}
