from fastapi import APIRouter
from pydantic import BaseModel

from app.core.config import APP_VERSION, get_settings

router = APIRouter(tags=["meta"])


class HealthResponse(BaseModel):
    status: str
    version: str
    env: str


@router.get("/healthz", response_model=HealthResponse)
def healthz() -> HealthResponse:
    """Liveness probe — used by the hosting platform and uptime checks."""
    settings = get_settings()
    return HealthResponse(status="ok", version=APP_VERSION, env=settings.app_env)
