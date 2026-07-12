"""Retrieval backends behind one protocol.

`QdrantRetriever` is the production path: embed the query (OpenAI,
text-embedding-3-small, 1536 dims) → cosine top-k from Qdrant Cloud.

`KeywordRetriever` is the zero-key fallback: deterministic token-overlap
scoring over the exported content corpus. It keeps the entire /chat surface —
retrieval scores, thresholds, citations — working offline, in tests, and for
frontend development, at zero cost.
"""

import json
import re
import time
from pathlib import Path
from typing import Protocol

from app.models.schemas import RetrievalResult, RetrievedChunk

_STOPWORDS = frozenset(
    [
        "a",
        "an",
        "and",
        "are",
        "as",
        "at",
        "be",
        "but",
        "by",
        "did",
        "do",
        "does",
        "for",
        "from",
        "has",
        "have",
        "he",
        "his",
        "how",
        "i",
        "in",
        "is",
        "it",
        "its",
        "of",
        "on",
        "or",
        "s",
        "that",
        "the",
        "them",
        "they",
        "this",
        "to",
        "was",
        "what",
        "when",
        "where",
        "which",
        "who",
        "why",
        "with",
        "you",
        "your",
    ]
)


def _tokens(text: str) -> set[str]:
    return {t for t in re.findall(r"[a-z0-9+#]+", text.lower()) if t not in _STOPWORDS}


class Retriever(Protocol):
    async def retrieve(self, query: str, top_k: int) -> RetrievalResult: ...


class KeywordRetriever:
    def __init__(self, content_json_path: str):
        raw = json.loads(Path(content_json_path).read_text())
        self._corpus: list[dict] = raw["blocks"]

    async def retrieve(self, query: str, top_k: int) -> RetrievalResult:
        started = time.perf_counter()
        query_tokens = _tokens(query)
        scored: list[RetrievedChunk] = []
        for block in self._corpus:
            block_tokens = _tokens(
                f"{block['title']} {block['body']} {' '.join(block.get('tags', []))}"
            )
            overlap = len(query_tokens & block_tokens)
            score = overlap / len(query_tokens) if query_tokens else 0.0
            scored.append(
                RetrievedChunk(
                    cite_id=block["id"],
                    section=block["section"],
                    title=block["title"],
                    text=block["body"],
                    score=round(score, 4),
                )
            )
        scored.sort(key=lambda c: c.score, reverse=True)
        elapsed = (time.perf_counter() - started) * 1000
        return RetrievalResult(chunks=scored[:top_k], embed_ms=0.0, search_ms=round(elapsed, 2))


class QdrantRetriever:
    def __init__(
        self,
        openai_api_key: str,
        embedding_model: str,
        qdrant_url: str,
        qdrant_api_key: str,
        collection: str,
    ):
        # Imported lazily so the fake pipeline never needs these packages' clients.
        from openai import AsyncOpenAI
        from qdrant_client import AsyncQdrantClient

        self._openai = AsyncOpenAI(api_key=openai_api_key)
        self._embedding_model = embedding_model
        self._qdrant = AsyncQdrantClient(url=qdrant_url, api_key=qdrant_api_key or None)
        self._collection = collection

    async def retrieve(self, query: str, top_k: int) -> RetrievalResult:
        started = time.perf_counter()
        embedding = await self._openai.embeddings.create(model=self._embedding_model, input=query)
        vector = embedding.data[0].embedding
        embed_ms = (time.perf_counter() - started) * 1000

        search_started = time.perf_counter()
        hits = await self._qdrant.query_points(
            collection_name=self._collection, query=vector, limit=top_k, with_payload=True
        )
        search_ms = (time.perf_counter() - search_started) * 1000

        chunks = [
            RetrievedChunk(
                cite_id=p.payload["cite_id"],
                section=p.payload["section"],
                title=p.payload["title"],
                text=p.payload["text"],
                score=round(p.score, 4),
            )
            for p in hits.points
        ]
        return RetrievalResult(
            chunks=chunks, embed_ms=round(embed_ms, 2), search_ms=round(search_ms, 2)
        )
