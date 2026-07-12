from app.services.guardrails import BudgetLedger, RateLimiter, estimate_cost_usd


def test_minute_limit():
    limiter = RateLimiter(per_minute=2, per_day=100)
    assert limiter.check("ip", now=0.0).allowed
    assert limiter.check("ip", now=1.0).allowed
    assert not limiter.check("ip", now=2.0).allowed
    assert limiter.check("ip", now=61.5).allowed  # window rolled


def test_day_limit():
    limiter = RateLimiter(per_minute=100, per_day=3)
    for i in range(3):
        assert limiter.check("ip", now=i * 3600.0).allowed
    denied = limiter.check("ip", now=4 * 3600.0)
    assert not denied.allowed
    assert "daily" in denied.reason


def test_limits_are_per_key():
    limiter = RateLimiter(per_minute=1, per_day=10)
    assert limiter.check("a", now=0.0).allowed
    assert limiter.check("b", now=0.0).allowed


def test_cost_estimate_haiku():
    # 1M in + 1M out at $1/$5 per MTok
    assert estimate_cost_usd("claude-haiku-4-5", 1_000_000, 1_000_000) == 6.0


def test_cost_estimate_unknown_model_is_zero():
    assert estimate_cost_usd("mystery", 1000, 1000) == 0.0


def test_budget_cap_and_persistence(tmp_path):
    path = str(tmp_path / "ledger.json")
    ledger = BudgetLedger(monthly_budget_usd=1.0, ledger_path=path)
    assert not ledger.exceeded
    ledger.add(0.6)
    assert not ledger.exceeded
    ledger.add(0.5)
    assert ledger.exceeded

    reloaded = BudgetLedger(monthly_budget_usd=1.0, ledger_path=path)
    assert reloaded.exceeded
    assert reloaded.spent_usd > 1.0
