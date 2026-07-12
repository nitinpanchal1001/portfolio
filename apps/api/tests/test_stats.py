def test_stats_track_answered_chats(client):
    assert client.get("/stats").json()["requests_served"] == 0

    client.post("/chat", json={"messages": [{"role": "user", "content": "What is Themis?"}]})
    client.post("/chat", json={"messages": [{"role": "user", "content": "qwerty zxcvb asdfg"}]})

    snapshot = client.get("/stats").json()
    assert snapshot["requests_served"] == 2
    assert snapshot["p50_latency_ms"] is not None
    assert snapshot["by_tier"]["simple"] == 1
    assert snapshot["by_tier"]["grounded-refusal"] == 1
    assert snapshot["since"] > 0
