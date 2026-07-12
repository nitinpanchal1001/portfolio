"""Chat pipeline: retrieve → threshold → route → stream typed SSE events.

Event vocabulary (the frontend contract, Phase 3+):
  meta     — pipeline transparency: model, tier, reason, retrieval scores/latency
  token    — answer text, tag-free
  citation — {"id": <cite_id>} the moment the model cites a source
  done     — usage, cost (4 decimals), total latency
  error    — {"code", "message"}; also used for graceful degradation states
"""

import json
import time
from collections.abc import AsyncIterator

from app.core.config import Settings
from app.models.schemas import ChatMessage, ChatRequest
from app.services.citations import CitationStreamParser
from app.services.guardrails import BudgetLedger, RateLimiter, estimate_cost_usd
from app.services.llm import AnswerStreamer
from app.services.model_router import choose_model
from app.services.prompts import build_system_prompt, out_of_scope_answer
from app.services.retrieval import Retriever
from app.services.stats import StatsTracker


def sse(event: str, data: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(data)}\n\n"


class ChatService:
    def __init__(
        self,
        settings: Settings,
        retriever: Retriever,
        streamer: AnswerStreamer,
        rate_limiter: RateLimiter,
        budget: BudgetLedger,
        stats: StatsTracker,
        is_fake: bool,
    ):
        self.settings = settings
        self.retriever = retriever
        self.streamer = streamer
        self.rate_limiter = rate_limiter
        self.budget = budget
        self.stats = stats
        self.is_fake = is_fake

    def validate(self, request: ChatRequest, client_key: str) -> tuple[str, str] | None:
        """Returns (error_code, message) or None if the request may proceed."""
        s = self.settings
        if self.budget.exceeded:
            return (
                "budget_exceeded",
                "The agent is in high demand this month — email Nitin directly instead.",
            )
        decision = self.rate_limiter.check(client_key)
        if not decision.allowed:
            return ("rate_limited", decision.reason)
        if len(request.messages[-1].content) > s.max_query_chars:
            return ("query_too_long", f"Keep questions under {s.max_query_chars} characters.")
        if sum(1 for m in request.messages if m.role == "user") > s.max_turns:
            return (
                "too_many_turns",
                "That's a good long conversation — for anything deeper, email Nitin.",
            )
        return None

    async def stream_answer(self, request: ChatRequest) -> AsyncIterator[str]:
        s = self.settings
        started = time.perf_counter()
        messages: list[ChatMessage] = request.messages
        query = messages[-1].content

        retrieval = await self.retriever.retrieve(query, s.retrieval_top_k)
        grounded = [c for c in retrieval.chunks if c.score >= s.retrieval_threshold]

        if not grounded:
            # Honest no-LLM refusal: still streams tokens so the UI is uniform.
            yield sse(
                "meta",
                {
                    "model": None,
                    "tier": "grounded-refusal",
                    "reason": "no source cleared the similarity threshold",
                    "retrieval": self._retrieval_meta(retrieval),
                    "fake": self.is_fake,
                },
            )
            for word in out_of_scope_answer([c.title for c in retrieval.chunks]).split(" "):
                yield sse("token", {"text": word + " "})
            done = self._done_payload(started, model=None, usage=None)
            self.stats.record(done["latency_ms"], "grounded-refusal")
            yield sse("done", done)
            return

        choice = choose_model(messages, model_simple=s.model_simple, model_deep=s.model_deep)
        yield sse(
            "meta",
            {
                "model": choice.model,
                "tier": choice.tier,
                "reason": choice.reason,
                "retrieval": self._retrieval_meta(retrieval),
                "fake": self.is_fake,
            },
        )

        system = build_system_prompt(grounded)
        parser = CitationStreamParser()
        usage: dict = {}
        seen_citations: list[str] = []
        valid_ids = {c.cite_id for c in grounded}

        async for kind, payload in self.streamer.stream(
            system, messages, grounded, choice.model, s.max_answer_tokens
        ):
            if kind == "usage":
                usage = json.loads(payload)
                continue
            for event, value in parser.feed(payload):
                if event == "token":
                    yield sse("token", {"text": value})
                elif value in valid_ids:  # drop hallucinated ids — never break the page contract
                    if value not in seen_citations:
                        seen_citations.append(value)
                    yield sse("citation", {"id": value, "index": seen_citations.index(value) + 1})
        for _event, value in parser.flush():
            yield sse("token", {"text": value})

        cost = estimate_cost_usd(
            choice.model, usage.get("input_tokens", 0), usage.get("output_tokens", 0)
        )
        self.budget.add(cost)
        done = self._done_payload(started, model=choice.model, usage=usage, cost=cost)
        self.stats.record(done["latency_ms"], choice.tier)
        yield sse("done", done)

    def _retrieval_meta(self, retrieval) -> dict:
        return {
            "embed_ms": retrieval.embed_ms,
            "search_ms": retrieval.search_ms,
            "threshold": self.settings.retrieval_threshold,
            "chunks": [
                {"cite_id": c.cite_id, "title": c.title, "score": c.score} for c in retrieval.chunks
            ],
        }

    def _done_payload(
        self, started: float, *, model: str | None, usage: dict | None, cost: float = 0.0
    ) -> dict:
        return {
            "model": model,
            "usage": usage or {},
            "cost_usd": round(cost, 4),
            "latency_ms": round((time.perf_counter() - started) * 1000),
        }
