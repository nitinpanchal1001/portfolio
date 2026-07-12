import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app


def make_settings(**overrides) -> Settings:
    """No provider keys → fake pipeline (keyword retrieval + canned streamer);
    in-memory budget ledger so tests never touch disk."""
    defaults = {"budget_ledger_path": "", "app_env": "local"}
    defaults.update(overrides)
    return Settings(**defaults)


@pytest.fixture
def client() -> TestClient:
    return TestClient(create_app(make_settings()))


def parse_sse(body: str) -> list[tuple[str, dict]]:
    import json

    events = []
    for block in body.strip().split("\n\n"):
        lines = block.split("\n")
        event = next(line[len("event: ") :] for line in lines if line.startswith("event: "))
        data = next(line[len("data: ") :] for line in lines if line.startswith("data: "))
        events.append((event, json.loads(data)))
    return events
