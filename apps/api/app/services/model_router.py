"""Heuristic model router — the transparency layer's centerpiece.

Cheap classification, deliberately readable: simple lookups go to Haiku,
multi-hop / comparative / architectural questions go to Sonnet. The chosen
model, tier, and human-readable reason are streamed to the client in the
`meta` event and rendered as the routing badge (Phase 4).
"""

import re

from app.models.schemas import ChatMessage, ModelChoice

_DEEP_MARKERS = re.compile(
    r"\b(why|how|compare|comparison|versus|vs|tradeoffs?|architect(?:ure|ed)?|design(?:ed)?|"
    r"decision|scal(?:e|ing|ability)|explain|walk me through|deep|detail|challeng(?:e|ing|es)|"
    r"complex|hardest|difficult)\b",
    re.IGNORECASE,
)


def choose_model(messages: list[ChatMessage], *, model_simple: str, model_deep: str) -> ModelChoice:
    query = messages[-1].content
    turns = sum(1 for m in messages if m.role == "user")

    if len(query) > 200:
        return ModelChoice(model=model_deep, tier="deep", reason="long, detailed question")
    if query.count("?") > 1:
        return ModelChoice(model=model_deep, tier="deep", reason="multi-part question")
    if _DEEP_MARKERS.search(query):
        return ModelChoice(model=model_deep, tier="deep", reason="reasoning / comparison question")
    if turns > 3:
        return ModelChoice(
            model=model_deep, tier="deep", reason="deep in conversation — more context to weigh"
        )
    return ModelChoice(model=model_simple, tier="simple", reason="simple lookup")
