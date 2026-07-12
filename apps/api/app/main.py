from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import chat, health, stats
from app.core.config import APP_VERSION, Settings, get_settings
from app.services.chat import ChatService
from app.services.guardrails import BudgetLedger, RateLimiter
from app.services.llm import AnthropicStreamer, FakeStreamer
from app.services.retrieval import KeywordRetriever, QdrantRetriever
from app.services.stats import StatsTracker


def build_chat_service(settings: Settings) -> ChatService:
    """Live pipeline when every provider is configured; deterministic fakes
    otherwise, so local dev and CI run the full /chat surface with no keys."""
    live = settings.has_live_pipeline
    if live:
        retriever = QdrantRetriever(
            openai_api_key=settings.openai_api_key,
            embedding_model=settings.embedding_model,
            qdrant_url=settings.qdrant_url,
            qdrant_api_key=settings.qdrant_api_key,
            collection=settings.qdrant_collection,
        )
        streamer = AnthropicStreamer(api_key=settings.anthropic_api_key)
    else:
        retriever = KeywordRetriever(settings.content_json_path)
        streamer = FakeStreamer()

    return ChatService(
        settings=settings,
        retriever=retriever,
        streamer=streamer,
        rate_limiter=RateLimiter(settings.rate_limit_per_minute, settings.rate_limit_per_day),
        budget=BudgetLedger(settings.monthly_budget_usd, settings.budget_ledger_path),
        stats=StatsTracker(),
        is_fake=not live,
    )


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or get_settings()

    app = FastAPI(
        title="Portfolio API",
        version=APP_VERSION,
        # Hide interactive docs outside local development.
        docs_url="/docs" if settings.app_env == "local" else None,
        redoc_url=None,
        openapi_url="/openapi.json" if settings.app_env == "local" else None,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=False,
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
    )

    app.state.chat_service = build_chat_service(settings)

    app.include_router(health.router)
    app.include_router(chat.router)
    app.include_router(stats.router)

    return app


app = create_app()
