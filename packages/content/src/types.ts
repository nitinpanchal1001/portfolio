/**
 * Content model for the portfolio.
 *
 * Everything renderable and citable derives from these types. The invariant
 * that makes RAG citations work: every `ContentBlock.id` is stable, unique,
 * and stamped onto the DOM as `data-cite-id`, so a citation returned by the
 * chat backend always resolves to a real, scrollable element on the page.
 */

export type SectionId = "hero" | "projects" | "experience" | "skills" | "education" | "contact";

export interface Metric {
  /** Short label, e.g. "detection precision" */
  label: string;
  /** Display value, e.g. "+35%" or "~800ms" */
  value: string;
}

export interface Link {
  label: string;
  href: string;
}

/**
 * The atomic unit of content. One block ≈ one embedding chunk ≈ one
 * citation target. Keep `body` self-contained: it must make sense when
 * retrieved in isolation by the RAG pipeline.
 */
export interface ContentBlock {
  /** Stable citation anchor. Never rename once published — treat as an API. */
  id: string;
  section: SectionId;
  title: string;
  /** Plain prose, no markdown. Self-contained for retrieval. */
  body: string;
  metrics?: Metric[];
  tags?: string[];
  links?: Link[];
}

export interface Project {
  id: string;
  name: string;
  tagline: string;
  stack: string[];
  links?: Link[];
  /** Pipeline stages for the animated architecture diagram, in order. */
  pipeline?: string[];
  blocks: ContentBlock[];
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  location: string;
  /** ISO date, first day of month. */
  start: string;
  /** ISO date, or null if current. */
  end: string | null;
  blocks: ContentBlock[];
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface Profile {
  name: string;
  role: string;
  tagline: string;
  location: string;
  email: string;
  github: string;
  linkedin: string;
  blocks: ContentBlock[];
}
