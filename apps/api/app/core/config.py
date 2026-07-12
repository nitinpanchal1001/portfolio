from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict

APP_VERSION = "0.2.0"

# apps/api/ — anchors default paths regardless of the process's cwd.
API_ROOT = Path(__file__).resolve().parent.parent.parent


class Settings(BaseSettings):
    """Runtime configuration, loaded from environment / .env.

    Every deploy-varying value lives here — nothing is hardcoded in route or
    service code. With no provider keys set (local dev), the chat pipeline
    degrades to deterministic fakes: keyword retrieval over the exported
    content corpus and a canned streamed answer, so the full SSE surface works
    offline and costs nothing.
    """

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_env: Literal["local", "staging", "production"] = "local"
    cors_origins: str = "http://localhost:3000"

    # --- Providers ---
    openai_api_key: str = ""  # embeddings (text-embedding-3-small)
    anthropic_api_key: str = ""  # answers (Haiku / Sonnet via the model router)

    # --- Vector store ---
    qdrant_url: str = ""
    qdrant_api_key: str = ""
    qdrant_collection: str = "portfolio"

    # --- RAG tuning ---
    embedding_model: str = "text-embedding-3-small"
    embedding_dims: int = 1536
    retrieval_top_k: int = 5
    # Below this cosine similarity the pipeline answers honestly instead of guessing.
    retrieval_threshold: float = 0.35

    # --- Model router ---
    model_simple: str = "claude-haiku-4-5"
    model_deep: str = "claude-sonnet-5"
    max_answer_tokens: int = 1024

    # --- Guardrails ---
    max_query_chars: int = 500
    max_turns: int = 8
    rate_limit_per_minute: int = 8
    rate_limit_per_day: int = 40
    monthly_budget_usd: float = 10.0
    # Cumulative spend ledger survives restarts; empty string → in-memory only.
    budget_ledger_path: str = str(API_ROOT / ".budget.json")

    # --- Content corpus (local keyword fallback + ingestion) ---
    content_json_path: str = str(
        API_ROOT.parent.parent / "packages" / "content" / "dist" / "content.json"
    )
    lore_dir: str = str(API_ROOT.parent.parent / "packages" / "content" / "lore")

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def has_live_pipeline(self) -> bool:
        """True when real embeddings + vector store + LLM are all configured."""
        return bool(self.openai_api_key and self.anthropic_api_key and self.qdrant_url)


@lru_cache
def get_settings() -> Settings:
    return Settings()
