/**
 * The citation engine's page half: scroll to a `data-cite-id` anchor and fire
 * the illumination pulse (`.cite-highlight` → `cite-pulse` keyframes in
 * globals.css). Returns the element so callers can draw the beam to it.
 */
export function illuminateCite(id: string): HTMLElement | null {
  const el = document.querySelector<HTMLElement>(`[data-cite-id="${CSS.escape(id)}"]`);
  if (!el) return null;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });

  el.classList.remove("cite-highlight");
  void el.offsetWidth; // restart the animation on rapid re-clicks
  el.classList.add("cite-highlight");
  el.addEventListener("animationend", () => el.classList.remove("cite-highlight"), {
    once: true,
  });
  return el;
}
