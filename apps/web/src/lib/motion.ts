import type { Transition, Variants } from "motion/react";

/**
 * Shared motion vocabulary. Every animated component draws from here so the
 * whole site moves with one physical character. Do not invent one-off
 * transitions inside components.
 */

/** Default spring — UI elements settling into place. */
export const spring: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 30,
  mass: 0.8,
};

/** Snappier spring — small elements: chips, toggles, citation markers. */
export const springSnappy: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 32,
  mass: 0.6,
};

/** Matches --ease-out-expo in globals.css. */
export const easeOutExpo = [0.16, 1, 0.3, 1] as const;

/** Scroll-reveal: short and confident. 300ms, not a second. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: easeOutExpo },
  },
};

/** Parent container that staggers its children's `fadeUp`. */
export const staggerChildren: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.07, delayChildren: 0.05 },
  },
};

/** Viewport config for whileInView reveals — fire once, slightly early. */
export const viewportOnce = { once: true, margin: "-80px" } as const;
