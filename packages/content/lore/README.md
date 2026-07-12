# Extended lore

Private, deeper context per project — design decisions, tradeoffs, war stories — that is
**ingested into the vector store but never rendered on the page**. This is what makes the
chat feel deeper than reading the site.

## Format

One markdown file per topic. Frontmatter binds each file to an existing on-page citation
anchor, so answers sourced from lore still illuminate a real section:

```markdown
---
cite_id: themis-rag-engine # must be an existing ContentBlock id
title: Themis — Why Qdrant
---

Prose. Each paragraph becomes one retrieval chunk, so keep paragraphs self-contained.
```

## Rules

- `cite_id` **must** match a `ContentBlock.id` from `packages/content/src` — the ingestion
  script fails otherwise. Citations must always resolve to a real DOM anchor.
- Write facts only. The chat's prompt contract forbids invention, but it can only be as
  honest as this corpus.
- These files are ingested by `apps/api/scripts/ingest.py`; an empty directory is fine.
