import { ImageResponse } from "next/og";

import { profile } from "@portfolio/content";

/**
 * OG card: dark canvas, node-graph motif, one electric accent — the same
 * visual language as the hero. Rendered at build time by Next.
 */

export const alt = `${profile.name} — ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NODES: [number, number][] = [
  [90, 90],
  [260, 180],
  [180, 420],
  [420, 520],
  [1050, 120],
  [940, 300],
  [1120, 460],
  [820, 540],
];
const EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [4, 5],
  [5, 6],
  [6, 7],
  [1, 5],
];

export default function OgImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "#0b0b12",
        color: "#eeeef4",
        fontFamily: "sans-serif",
        position: "relative",
      }}
    >
      <svg
        width="1200"
        height="630"
        viewBox="0 0 1200 630"
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        {EDGES.map(([a, b], i) => (
          <line
            key={i}
            x1={NODES[a][0]}
            y1={NODES[a][1]}
            x2={NODES[b][0]}
            y2={NODES[b][1]}
            stroke="rgba(255,255,255,0.09)"
            strokeWidth={1.5}
          />
        ))}
        {NODES.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 5 : 3} fill="rgba(94,234,212,0.55)" />
        ))}
      </svg>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontSize: 26,
          letterSpacing: 8,
          color: "#5eead4",
          textTransform: "uppercase",
        }}
      >
        <div
          style={{
            width: 12,
            height: 12,
            borderRadius: 999,
            background: "#5eead4",
            display: "flex",
          }}
        />
        {profile.role}
      </div>
      <div style={{ fontSize: 104, fontWeight: 700, marginTop: 18, letterSpacing: -3 }}>
        {profile.name}
      </div>
      <div style={{ fontSize: 30, color: "#9a9aac", marginTop: 22 }}>
        Ask the portfolio anything — answers cite the page itself.
      </div>
    </div>,
    size,
  );
}
