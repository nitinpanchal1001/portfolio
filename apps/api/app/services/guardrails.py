"""Guardrails for a public LLM endpoint: rate limits and a hard budget cap.

In-memory per-process limiter (single small instance — fine to start; swap for
Redis when scaling out). The budget ledger persists cumulative monthly spend
to a JSON file so restarts don't reset the cap.
"""

import json
import time
from dataclasses import dataclass
from pathlib import Path

# $/MTok (input, output) — used for the per-answer cost in the transparency
# layer and for the monthly budget ledger.
MODEL_PRICES_PER_MTOK: dict[str, tuple[float, float]] = {
    "claude-haiku-4-5": (1.00, 5.00),
    "claude-sonnet-5": (3.00, 15.00),
}


def estimate_cost_usd(model: str, input_tokens: int, output_tokens: int) -> float:
    price_in, price_out = MODEL_PRICES_PER_MTOK.get(model, (0.0, 0.0))
    return (input_tokens * price_in + output_tokens * price_out) / 1_000_000


@dataclass
class RateDecision:
    allowed: bool
    reason: str = ""


class RateLimiter:
    def __init__(self, per_minute: int, per_day: int):
        self._per_minute = per_minute
        self._per_day = per_day
        self._hits: dict[str, list[float]] = {}

    def check(self, key: str, now: float | None = None) -> RateDecision:
        now = now if now is not None else time.time()
        hits = [t for t in self._hits.get(key, []) if now - t < 86_400]
        if len(hits) >= self._per_day:
            self._hits[key] = hits
            return RateDecision(False, "daily limit reached")
        if sum(1 for t in hits if now - t < 60) >= self._per_minute:
            self._hits[key] = hits
            return RateDecision(False, "slow down a little")
        hits.append(now)
        self._hits[key] = hits
        return RateDecision(True)


class BudgetLedger:
    """Cumulative spend per calendar month with a hard cap. When the cap is
    hit, /chat degrades gracefully instead of surprising anyone with a bill."""

    def __init__(self, monthly_budget_usd: float, ledger_path: str = ""):
        self._budget = monthly_budget_usd
        self._path = Path(ledger_path) if ledger_path else None
        self._month, self._spent = self._load()

    def _current_month(self) -> str:
        return time.strftime("%Y-%m")

    def _load(self) -> tuple[str, float]:
        if self._path and self._path.exists():
            try:
                data = json.loads(self._path.read_text())
                return data.get("month", self._current_month()), float(data.get("spent", 0.0))
            except (ValueError, OSError):
                pass
        return self._current_month(), 0.0

    def _save(self) -> None:
        if self._path:
            self._path.write_text(json.dumps({"month": self._month, "spent": self._spent}))

    def _roll_month(self) -> None:
        month = self._current_month()
        if month != self._month:
            self._month, self._spent = month, 0.0

    @property
    def exceeded(self) -> bool:
        self._roll_month()
        return self._spent >= self._budget

    @property
    def spent_usd(self) -> float:
        self._roll_month()
        return self._spent

    def add(self, cost_usd: float) -> None:
        self._roll_month()
        self._spent += cost_usd
        self._save()
