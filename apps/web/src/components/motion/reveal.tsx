"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

import { fadeUp, viewportOnce } from "@/lib/motion";

interface RevealProps {
  children: ReactNode;
  /** Extra delay in seconds, for manual sequencing outside a stagger parent. */
  delay?: number;
  className?: string;
  /** Render as a different element, e.g. "section" | "li". */
  as?: "div" | "section" | "li" | "span";
}

/**
 * Scroll-reveal primitive. Fades content up as it enters the viewport.
 * Respects prefers-reduced-motion by rendering statically.
 */
export function Reveal({ children, delay = 0, className, as = "div" }: RevealProps) {
  const reduceMotion = useReducedMotion();
  const Component = motion[as];

  if (reduceMotion) {
    const Static = as;
    return <Static className={className}>{children}</Static>;
  }

  return (
    <Component
      className={className}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      transition={delay ? { delay } : undefined}
    >
      {children}
    </Component>
  );
}
