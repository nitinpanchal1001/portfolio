"""Ingestion: content corpus → embeddings → Qdrant. Run at deploy time.

    cd apps/api && uv run python scripts/ingest.py

Reads the exported corpus (packages/content/dist/content.json — run
`npm run export --workspace=packages/content` first) plus extended lore
markdown, embeds every chunk with text-embedding-3-small (1536 dims), and
recreates the Qdrant collection idempotently.

Lore files (packages/content/lore/*.md) carry YAML-ish frontmatter with a
`cite_id` that MUST match an on-page block id — citations always resolve to a
real DOM anchor. Each paragraph becomes one chunk.
"""

import asyncio
import json
import re
import sys
from pathlib import Path
from uuid import uuid5

# Make `app` importable when run as a script.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from uuid import NAMESPACE_URL

from app.core.config import get_settings

FRONTMATTER = re.compile(r"\A---\s*\n(.*?)\n---\s*\n", re.DOTALL)


def load_content_chunks(content_json_path: str) -> list[dict]:
    raw = json.loads(Path(content_json_path).read_text())
    return [
        {
            "cite_id": b["id"],
            "section": b["section"],
            "title": b["title"],
            "text": b["body"],
            "source": "page",
        }
        for b in raw["blocks"]
    ]


def load_lore_chunks(lore_dir: str, valid_ids: set[str]) -> list[dict]:
    chunks: list[dict] = []
    for path in sorted(Path(lore_dir).glob("*.md")):
        if path.name.lower() == "readme.md":
            continue
        text = path.read_text()
        match = FRONTMATTER.match(text)
        if not match:
            raise SystemExit(f"{path.name}: missing frontmatter (--- cite_id: … ---)")
        meta = dict(
            (k.strip(), v.strip())
            for k, v in (line.split(":", 1) for line in match.group(1).splitlines() if ":" in line)
        )
        cite_id = meta.get("cite_id", "")
        if cite_id not in valid_ids:
            raise SystemExit(
                f"{path.name}: cite_id '{cite_id}' does not match any on-page content block"
            )
        body = text[match.end() :]
        for i, paragraph in enumerate(p.strip() for p in body.split("\n\n")):
            if paragraph:
                chunks.append(
                    {
                        "cite_id": cite_id,
                        "section": "lore",
                        "title": meta.get("title", path.stem),
                        "text": paragraph,
                        "source": f"lore:{path.stem}:{i}",
                    }
                )
    return chunks


async def main() -> None:
    from openai import AsyncOpenAI
    from qdrant_client import AsyncQdrantClient
    from qdrant_client.models import Distance, PointStruct, VectorParams

    settings = get_settings()
    if not (settings.openai_api_key and settings.qdrant_url):
        raise SystemExit("Set OPENAI_API_KEY and QDRANT_URL in apps/api/.env before ingesting.")

    page_chunks = load_content_chunks(settings.content_json_path)
    lore_chunks = load_lore_chunks(settings.lore_dir, {c["cite_id"] for c in page_chunks})
    chunks = page_chunks + lore_chunks
    print(f"embedding {len(page_chunks)} page chunks + {len(lore_chunks)} lore chunks…")

    openai = AsyncOpenAI(api_key=settings.openai_api_key)
    response = await openai.embeddings.create(
        model=settings.embedding_model, input=[c["text"] for c in chunks]
    )
    vectors = [item.embedding for item in response.data]

    qdrant = AsyncQdrantClient(url=settings.qdrant_url, api_key=settings.qdrant_api_key or None)
    await qdrant.recreate_collection(
        collection_name=settings.qdrant_collection,
        vectors_config=VectorParams(size=settings.embedding_dims, distance=Distance.COSINE),
    )
    await qdrant.upsert(
        collection_name=settings.qdrant_collection,
        points=[
            PointStruct(
                # Stable ids → re-ingestion is idempotent.
                id=str(uuid5(NAMESPACE_URL, chunk["source"] + chunk["cite_id"])),
                vector=vector,
                payload=chunk,
            )
            for chunk, vector in zip(chunks, vectors, strict=True)
        ],
    )
    print(f"upserted {len(chunks)} chunks → {settings.qdrant_collection} @ {settings.qdrant_url}")


if __name__ == "__main__":
    asyncio.run(main())
