from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse, StreamingResponse

from app.models.schemas import ChatRequest
from app.services.chat import ChatService

router = APIRouter()

# Friendly HTTP codes per degradation state — the frontend designs each one.
_ERROR_STATUS = {
    "rate_limited": 429,
    "too_many_turns": 429,
    "query_too_long": 413,
    "budget_exceeded": 503,
}


def _client_key(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


@router.post("/chat")
async def chat(request: Request, body: ChatRequest):
    service: ChatService = request.app.state.chat_service

    error = service.validate(body, _client_key(request))
    if error:
        code, message = error
        return JSONResponse(
            status_code=_ERROR_STATUS.get(code, 400),
            content={"error": code, "message": message},
        )

    return StreamingResponse(
        service.stream_answer(body),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
