export * from "./types";
export { profile } from "./profile";
export { experience } from "./experience";
export { projects } from "./projects";
export { skills, skillsBlock } from "./skills";

import { experience } from "./experience";
import { profile } from "./profile";
import { projects } from "./projects";
import { skillsBlock } from "./skills";
import type { ContentBlock } from "./types";

/**
 * Every citable block on the site, flattened. This is the exact corpus the
 * embedding pipeline ingests — page and vector store can never drift apart.
 */
export function allContentBlocks(): ContentBlock[] {
  const blocks: ContentBlock[] = [
    ...profile.blocks,
    ...projects.flatMap((p) => p.blocks),
    ...experience.flatMap((e) => e.blocks),
    skillsBlock,
  ];

  const seen = new Set<string>();
  for (const block of blocks) {
    if (seen.has(block.id)) {
      throw new Error(`Duplicate content block id: "${block.id}" — cite ids must be unique`);
    }
    seen.add(block.id);
  }
  return blocks;
}
