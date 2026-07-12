"""Answer streaming behind one protocol.

`AnthropicStreamer` is the production path (official SDK, SSE token stream).
`FakeStreamer` produces a deterministic cited answer from the retrieved
chunks — zero keys, zero cost — so the full chat surface works offline.

Both yield ("token", str) events followed by one ("usage", json) event, which
carries input/output token counts for the cost ledger and transparency layer.
"""

import asyncio
import json
from collections.abc import AsyncIterator
from typing import Protocol

from app.models.schemas import ChatMessage, RetrievedChunk

Event = tuple[str, str]


class AnswerStreamer(Protocol):
    def stream(
        self,
        system: str,
        messages: list[ChatMessage],
        chunks: list[RetrievedChunk],
        model: str,
        max_tokens: int,
    ) -> AsyncIterator[Event]: ...


class AnthropicStreamer:
    def __init__(self, api_key: str):
        from anthropic import AsyncAnthropic

        self._client = AsyncAnthropic(api_key=api_key)

    async def stream(
        self,
        system: str,
        messages: list[ChatMessage],
        chunks: list[RetrievedChunk],
        model: str,
        max_tokens: int,
    ) -> AsyncIterator[Event]:
        async with self._client.messages.stream(
            model=model,
            max_tokens=max_tokens,
            system=system,
            messages=[{"role": m.role, "content": m.content} for m in messages],
        ) as stream:
            async for text in stream.text_stream:
                yield ("token", text)
            final = await stream.get_final_message()
        yield (
            "usage",
            json.dumps(
                {
                    "input_tokens": final.usage.input_tokens,
                    "output_tokens": final.usage.output_tokens,
                }
            ),
        )


class FakeStreamer:
    """Grounded canned answer: paraphrases the top chunks with real [cite:] tags,
    streamed word by word so the frontend's streaming UX is exercised."""

    def __init__(self, delay_s: float = 0.0):
        self._delay_s = delay_s

    async def stream(
        self,
        system: str,
        messages: list[ChatMessage],
        chunks: list[RetrievedChunk],
        model: str,
        max_tokens: int,
    ) -> AsyncIterator[Event]:
        top = chunks[:2]
        parts = [
            "(dev mode — no API keys configured, this answer is assembled from retrieval only) "
        ]
        for chunk in top:
            first_sentence = chunk.text.split(". ")[0].rstrip(".")
            parts.append(f"{first_sentence}. [cite:{chunk.cite_id}] ")

        text = "".join(parts)
        for word in text.split(" "):
            if self._delay_s:
                await asyncio.sleep(self._delay_s)
            yield ("token", word + " ")
        yield ("usage", json.dumps({"input_tokens": 0, "output_tokens": 0}))
