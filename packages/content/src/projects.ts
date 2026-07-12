import type { Project } from "./types";

export const projects: Project[] = [
  {
    id: "themis",
    name: "Themis",
    tagline:
      "Autonomous compliance agent — citation-backed violation detection across 4 frameworks",
    stack: [
      "Next.js",
      "FastAPI",
      "RAG",
      "Qdrant",
      "PostgreSQL",
      "Redis",
      "Celery",
      "Docker",
      "LiteLLM",
    ],
    pipeline: ["S3", "parse", "chunk", "embed", "index", "RAG", "LLM reasoning", "risk score"],
    blocks: [
      {
        id: "themis-overview",
        section: "projects",
        title: "Themis — Overview",
        body: "Themis is a multi-tenant agentic SaaS built by Nitin with a 3-stage pipeline: policy RAG, LLM reasoning, then deterministic risk scoring. It ingests documents across 5 formats and auto-detects citation-backed violations across 4 compliance frameworks (GDPR, HIPAA, PCI-DSS, SOX), cutting manual review effort by roughly 80%.",
        metrics: [
          { label: "manual review effort", value: "-80%" },
          { label: "frameworks", value: "4" },
          { label: "document formats", value: "5" },
        ],
        tags: ["compliance", "agentic", "SaaS"],
      },
      {
        id: "themis-rag-engine",
        section: "projects",
        title: "Themis — RAG Engine",
        body: "Themis's RAG engine runs on Qdrant with 1536-dimension OpenAI embeddings, retrieving the top-5 policy clauses per document chunk to ground the LLM and eliminate hallucinated citations. This lifted violation-detection precision by roughly 35%.",
        metrics: [
          { label: "detection precision", value: "+35%" },
          { label: "embedding dims", value: "1536" },
        ],
        tags: ["RAG", "Qdrant", "embeddings"],
      },
      {
        id: "themis-ingestion",
        section: "projects",
        title: "Themis — Ingestion Pipeline",
        body: "Nitin engineered an async Celery ingestion pipeline (S3 → parse → chunk → embed → index) with automatic retries, sustaining ~99% task reliability on uploads of 50 MB and larger. It feeds a deterministic 0–100 risk-scoring engine with confidence-weighted evidence.",
        metrics: [
          { label: "task reliability", value: "~99%" },
          { label: "upload size", value: "50MB+" },
        ],
        tags: ["Celery", "pipelines", "reliability"],
      },
      {
        id: "themis-security",
        section: "projects",
        title: "Themis — Security",
        body: "Themis is secured with tenant isolation, 3-role RBAC, JWT auth using 15-minute access tokens with rotating 7-day refresh tokens, rate limiting, request-size caps, and security headers.",
        tags: ["security", "JWT", "RBAC"],
      },
    ],
  },
  {
    id: "stayzy",
    name: "StayZy",
    tagline: "Full-stack accommodation booking platform",
    stack: ["React.js", "Node.js", "Express.js", "MongoDB"],
    blocks: [
      {
        id: "stayzy-overview",
        section: "projects",
        title: "StayZy — Overview",
        body: "StayZy is a full-stack accommodation booking platform (MERN) built by Nitin with JWT-based authentication, session management, and owner/guest role separation. Its booking engine uses date-conflict validation to prevent double bookings, alongside property listing CRUD, image uploads, and search/filter across 50+ listings.",
        metrics: [{ label: "listings", value: "50+" }],
        tags: ["MERN", "booking", "auth"],
      },
    ],
  },
];
