"use client";

import { useEffect, useRef } from "react";

/**
 * Hero background: a drifting node graph where "requests" periodically fire
 * along edges — evoking an LLM orchestration layer routing traffic.
 *
 * Performance/a11y contract:
 * - DPR capped at 2, single rAF loop, O(n²) edges with small n.
 * - Pauses when the tab is hidden.
 * - prefers-reduced-motion → one static frame, no animation.
 * - Re-reads colors when the theme flips (data-theme mutation).
 */

const NODE_COUNT = 44;
const LINK_DIST = 160;
const PULSE_EVERY_MS = 900;

interface MeshNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

interface Pulse {
  from: MeshNode;
  to: MeshNode;
  t: number;
  speed: number;
}

export function NodeMesh({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let width = 0;
    let height = 0;
    let raf = 0;
    let lastPulseAt = 0;
    let nodes: MeshNode[] = [];
    let pulses: Pulse[] = [];

    const colors = { line: "", node: "", accent: "" };

    function readColors() {
      const styles = getComputedStyle(document.documentElement);
      colors.accent = styles.getPropertyValue("--accent").trim() || "#22d3ee";
      const dark = document.documentElement.dataset.theme !== "light";
      colors.line = dark ? "rgba(255,255,255,0.055)" : "rgba(20,20,40,0.07)";
      colors.node = dark ? "rgba(255,255,255,0.22)" : "rgba(20,20,40,0.25)";
    }

    function seed() {
      nodes = Array.from({ length: NODE_COUNT }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.16,
        r: 1 + Math.random() * 1.4,
      }));
      pulses = [];
    }

    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (nodes.length === 0) seed();
      if (reduceMotion) draw(0);
    }

    function spawnPulse(now: number) {
      // fire along a random sufficiently-close pair
      for (let attempt = 0; attempt < 12; attempt++) {
        const a = nodes[Math.floor(Math.random() * nodes.length)];
        const b = nodes[Math.floor(Math.random() * nodes.length)];
        if (!a || !b || a === b) continue;
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist > 40 && dist < LINK_DIST) {
          pulses.push({ from: a, to: b, t: 0, speed: 0.9 + Math.random() * 0.7 });
          lastPulseAt = now;
          return;
        }
      }
    }

    function draw(dt: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      // drift + wrap
      for (const n of nodes) {
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        if (n.x < -10) n.x = width + 10;
        if (n.x > width + 10) n.x = -10;
        if (n.y < -10) n.y = height + 10;
        if (n.y > height + 10) n.y = -10;
      }

      // edges
      ctx.strokeStyle = colors.line;
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (!a) continue;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          if (!b) continue;
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < LINK_DIST) {
            ctx.globalAlpha = 1 - dist / LINK_DIST;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;

      // nodes
      ctx.fillStyle = colors.node;
      for (const n of nodes) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // pulses — a request travelling along an edge
      ctx.fillStyle = colors.accent;
      pulses = pulses.filter((p) => p.t < 1);
      for (const p of pulses) {
        p.t += 0.014 * p.speed * dt;
        const x = p.from.x + (p.to.x - p.from.x) * p.t;
        const y = p.from.y + (p.to.y - p.from.y) * p.t;
        const fade = Math.sin(Math.PI * Math.min(p.t, 1));
        ctx.globalAlpha = 0.9 * fade;
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.25 * fade;
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    let prev = performance.now();
    function frame(now: number) {
      // dt normalized to ~60fps units, clamped across tab-sleeps
      const dt = Math.min((now - prev) / 16.7, 3);
      prev = now;
      if (now - lastPulseAt > PULSE_EVERY_MS) spawnPulse(now);
      draw(dt);
      raf = requestAnimationFrame(frame);
    }

    function onVisibility() {
      if (document.hidden) {
        cancelAnimationFrame(raf);
      } else if (!reduceMotion) {
        prev = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }

    readColors();
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const themeObserver = new MutationObserver(() => {
      readColors();
      if (reduceMotion) draw(0);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    document.addEventListener("visibilitychange", onVisibility);
    if (!reduceMotion) raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden />;
}
