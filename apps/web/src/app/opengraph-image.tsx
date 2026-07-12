import { ImageResponse } from "next/og";

import { profile } from "@portfolio/content";

/**
 * OG card: neubrutalist — cream paper, ink borders, hard offset shadows, one
 * electric-cyan stamp. Same visual language as the site.
 */

export const alt = `${profile.name} — ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#25252e";
const CREAM = "#f5eedd";
const CYAN = "#5ce6e6";

export default function OgImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: CREAM,
        color: INK,
        fontFamily: "sans-serif",
      }}
    >
      {/* main card with hard shadow */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          background: "#fffdf7",
          border: `4px solid ${INK}`,
          borderRadius: 14,
          boxShadow: `14px 14px 0 0 ${INK}`,
          padding: "56px 72px",
          maxWidth: 980,
        }}
      >
        <div
          style={{
            display: "flex",
            background: CYAN,
            border: `3px solid ${INK}`,
            borderRadius: 8,
            boxShadow: `5px 5px 0 0 ${INK}`,
            padding: "8px 18px",
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: 6,
            textTransform: "uppercase",
          }}
        >
          {profile.role}
        </div>
        <div style={{ fontSize: 96, fontWeight: 800, marginTop: 28, letterSpacing: -3 }}>
          {profile.name}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 26,
            fontSize: 30,
            color: "#4a4a58",
          }}
        >
          Ask the portfolio anything — answers cite the page itself.
        </div>
        <div style={{ display: "flex", gap: 14, marginTop: 34 }}>
          {["RAG", "cited answers", "model routing"].map((chip) => (
            <div
              key={chip}
              style={{
                display: "flex",
                border: `3px solid ${INK}`,
                borderRadius: 8,
                padding: "6px 16px",
                fontSize: 22,
                fontWeight: 600,
                background: CREAM,
                boxShadow: `4px 4px 0 0 ${INK}`,
              }}
            >
              {chip}
            </div>
          ))}
        </div>
      </div>
    </div>,
    size,
  );
}
