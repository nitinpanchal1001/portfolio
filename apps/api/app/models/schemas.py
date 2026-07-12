from typing import Literal

from pydantic import BaseModel, Field


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    """The API is stateless — the client sends the whole conversation."""

    messages: list[ChatMessage] = Field(min_length=1)


class RetrievedChunk(BaseModel):
    """One scored hit from the vector store; `cite_id` always resolves to a
    `data-cite-id` DOM anchor on the page."""

    cite_id: str
    section: str
    title: str
    text: str
    score: float


class RetrievalResult(BaseModel):
    chunks: list[RetrievedChunk]
    embed_ms: float
    search_ms: float


class ModelChoice(BaseModel):
    model: str
    tier: Literal["simple", "deep"]
    reason: str
