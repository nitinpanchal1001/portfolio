"""Honest, in-memory service stats for the footer status strip.

Tracks answered chats since process start. Per-process only — good enough for
one small instance, and honest about it (`since` is exposed).
"""

import time
from statistics import median


class StatsTracker:
    MAX_SAMPLES = 500

    def __init__(self) -> None:
        self._started = time.time()
        self._requests = 0
        self._latencies_ms: list[float] = []
        self._by_tier: dict[str, int] = {}

    def record(self, latency_ms: float, tier: str) -> None:
        self._requests += 1
        self._latencies_ms.append(latency_ms)
        if len(self._latencies_ms) > self.MAX_SAMPLES:
            self._latencies_ms = self._latencies_ms[-self.MAX_SAMPLES :]
        self._by_tier[tier] = self._by_tier.get(tier, 0) + 1

    def snapshot(self) -> dict:
        return {
            "requests_served": self._requests,
            "p50_latency_ms": round(median(self._latencies_ms)) if self._latencies_ms else None,
            "by_tier": self._by_tier,
            "since": int(self._started),
        }
