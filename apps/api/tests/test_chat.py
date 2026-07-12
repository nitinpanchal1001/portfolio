"""End-to-end /chat tests over the fake pipeline (no keys, no network)."""

from fastapi.testclient import TestClient

from app.main import create_app
from tests.conftest import make_settings, parse_sse


def post_chat(client: TestClient, content: str, history: list[dict] | None = None):
    messages = (history or []) + [{"role": "user", "content": content}]
    return client.post("/chat", json={"messages": messages})


def test_grounded_answer_streams_meta_tokens_citations_done(client):
    response = post_chat(client, "What is Themis?")
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/event-stream")

    events = parse_sse(response.text)
    kinds = [k for k, _ in events]
    assert kinds[0] == "meta"
    assert kinds[-1] == "done"
    assert "token" in kinds
    assert "citation" in kinds

    meta = events[0][1]
    assert meta["fake"] is True
    assert meta["model"] == "claude-haiku-4-5"
    assert meta["retrieval"]["chunks"][0]["cite_id"].startswith("themis")

    citation_ids = {d["id"] for k, d in events if k == "citation"}
    valid_ids = {c["cite_id"] for c in meta["retrieval"]["chunks"]}
    assert citation_ids <= valid_ids  # every citation resolves to a real anchor

    text = "".join(d["text"] for k, d in events if k == "token")
    assert "[cite:" not in text  # markup never leaks


def test_off_topic_question_gets_honest_refusal(client):
    response = post_chat(client, "qwerty asdfgh zxcvbn")
    events = parse_sse(response.text)
    meta = events[0][1]
    assert meta["tier"] == "grounded-refusal"
    assert meta["model"] is None
    text = "".join(d["text"] for k, d in events if k == "token")
    assert "only know Nitin" in text
    assert events[-1][1]["cost_usd"] == 0.0


def test_deep_question_routes_to_sonnet(client):
    response = post_chat(client, "How does Themis eliminate hallucinated citations?")
    meta = parse_sse(response.text)[0][1]
    assert meta["model"] == "claude-sonnet-5"
    assert meta["tier"] == "deep"


def test_query_too_long_rejected(client):
    response = post_chat(client, "x" * 600)
    assert response.status_code == 413
    assert response.json()["error"] == "query_too_long"


def test_too_many_turns_rejected():
    client = TestClient(create_app(make_settings(max_turns=2)))
    history = [
        {"role": "user", "content": "one"},
        {"role": "assistant", "content": "…"},
        {"role": "user", "content": "two"},
        {"role": "assistant", "content": "…"},
    ]
    response = post_chat(client, "three", history)
    assert response.status_code == 429
    assert response.json()["error"] == "too_many_turns"


def test_rate_limit_returns_429():
    client = TestClient(create_app(make_settings(rate_limit_per_minute=1)))
    assert post_chat(client, "What is Themis?").status_code == 200
    limited = post_chat(client, "What is StayZy?")
    assert limited.status_code == 429
    assert limited.json()["error"] == "rate_limited"


def test_budget_exceeded_degrades_gracefully():
    client = TestClient(create_app(make_settings(monthly_budget_usd=0.0)))
    response = post_chat(client, "What is Themis?")
    assert response.status_code == 503
    assert response.json()["error"] == "budget_exceeded"
    assert "email Nitin" in response.json()["message"]
