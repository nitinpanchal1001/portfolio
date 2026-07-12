/**
 * Emits the citable corpus as JSON for the Python ingestion pipeline
 * (apps/api/scripts/ingest.py) and for the API's local keyword fallback.
 *
 * Run: npm run export --workspace=packages/content
 * Output: packages/content/dist/content.json
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { allContentBlocks } from "../src/index";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "dist");
const outFile = join(outDir, "content.json");

const blocks = allContentBlocks();

mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, JSON.stringify({ blocks }, null, 2) + "\n");

console.log(`exported ${blocks.length} content blocks → ${outFile}`);
