"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

interface ParsedMetric {
  prefix: string;
  target: number;
  suffix: string;
  decimals: number;
}

/** "~800ms" → { prefix: "~", target: 800, suffix: "ms" }; "-40%" → { "-", 40, "%" } */
function parseMetric(value: string): ParsedMetric | null {
  const match = value.match(/^([^0-9]*)(\d+(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const [, prefix = "", num = "0", suffix = ""] = match;
  return {
    prefix,
    target: Number.parseFloat(num),
    suffix,
    decimals: num.includes(".") ? (num.split(".")[1]?.length ?? 0) : 0,
  };
}

/**
 * Animated count-up for resume metrics ("600+", "-40%", "~800ms").
 * Counts from 0 when scrolled into view; renders statically for
 * reduced motion or unparseable values.
 */
export function MetricCounter({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const parsed = parseMetric(value);
    if (!inView || reduceMotion || !parsed || !ref.current) return;
    const el = ref.current;
    const { prefix, target, suffix, decimals } = parsed;

    const controls = animate(0, target, {
      duration: 1.1,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        el.textContent = `${prefix}${latest.toFixed(decimals)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [inView, reduceMotion, value]);

  // Render the final value for SSR / no-JS / reduced motion; the effect
  // takes over the text node only when it animates.
  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}
