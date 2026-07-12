# Portfolio — AI-Native Portfolio with Grounded RAG Chat

A portfolio where visitors ask questions and get streamed, citation-backed answers — each
citation scrolls to and illuminates the exact section of the page it came from.

## Structure

```
apps/
  web/        Next.js + Tailwind v4 + Motion — the site
  api/        FastAPI — RAG chat, model routing, citations
packages/
  content/    Single source of truth for all content. Feeds the rendered
              page, the embedding pipeline, and citation anchors.
```

**Core invariant:** every piece of content is a `ContentBlock` with a stable `id`, rendered to
the DOM as `data-cite-id`. The RAG pipeline embeds the exact same blocks, so every citation the
chat returns resolves to a real, scrollable element on the page.

## Development

```bash
# frontend (http://localhost:3000)
npm install
npm run dev:web

# backend (http://localhost:8000) — requires uv
cd apps/api && cp .env.example .env && cd ../..
npm run export:content   # emit the corpus for retrieval
npm run dev:api
```

With no provider keys in `apps/api/.env`, the chat API runs a **deterministic fake
pipeline** — keyword retrieval over the exported corpus and a canned streamed answer —
so the full SSE surface (meta, tokens, citations, done) works offline at zero cost.

## Chat API (Phase 2)

`POST /chat` takes `{messages: [{role, content}, …]}` and streams typed SSE events:

| event      | payload                                                           |
| ---------- | ----------------------------------------------------------------- |
| `meta`     | model, routing tier + reason, retrieval scores/latency/threshold  |
| `token`    | answer text, `[cite:…]` markup already stripped                   |
| `citation` | `{id, index}` — id always resolves to a `data-cite-id` DOM anchor |
| `done`     | token usage, cost (4 decimals), total latency                     |

Guardrails: per-IP rate limits (minute + day), query length cap, turn cap, and a hard
monthly budget ledger (`MONTHLY_BUDGET_USD`) that degrades chat gracefully when hit.
The model router sends simple lookups to Haiku and reasoning questions to Sonnet — its
choice is streamed in `meta` and rendered by the transparency layer (Phase 4).

**Going live:** set `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `QDRANT_URL` (+ key) in
`apps/api/.env`, then `npm run ingest` to embed the corpus (page blocks + extended lore
from `packages/content/lore/`) into Qdrant.

## Quality gates

```bash
npm run lint          # eslint (web)
npm run typecheck     # tsc across workspaces
npm run test:api      # pytest (api)
npm run format:check  # prettier
cd apps/api && uv run ruff check .
```

## Deployment

- **Web** → Vercel. Root directory: `apps/web`. Vercel auto-detects the npm workspace.
- **API** → Render / Fly / Railway. Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
  from `apps/api`. Set `APP_ENV=production` and `CORS_ORIGINS=<your-domain>`.

## Design system

Tokens live in `apps/web/src/app/globals.css` (Tailwind v4 `@theme`). Dark is canonical; light
derives from the same tokens via `data-theme`. The accent color is reserved for AI-touched
moments: citations, routing badges, illumination. Browse it at `/styleguide`.

Type: Clash Display (display, self-hosted) · Inter (body) · JetBrains Mono (system voice).
Motion vocabulary: `apps/web/src/lib/motion.ts` — all animation draws from these shared
transitions and respects `prefers-reduced-motion`.

## Roadmap

- [x] **Phase 0** — Foundation: monorepo, design tokens, typography, motion, styleguide
- [x] **Phase 1** — Static portfolio: hero, pipeline project cards, experience timeline
- [x] **Phase 2** — RAG backend: ingestion, retrieval, streaming citations, guardrails
- [x] **Phase 3** — Chat + citation illumination: glass panel (⌘K), streamed cited answers,
      dock-aside + scroll + glow + beam, designed error states
- [x] **Phase 4** — Transparency layer: routing badge per answer, under-the-hood panel
      (retrieval score bars vs threshold, latencies, tokens, cost), live footer status strip
- [ ] **Phase 5** — Launch: SEO/OG/sitemap/robots/JSON-LD are done; remaining =
      deploys (Vercel + Render + Qdrant), provider keys + `npm run ingest`, analytics, Sentry
