from fastapi import APIRouter, Request

router = APIRouter()


@router.get("/stats")
async def stats(request: Request) -> dict:
    """Live service stats for the footer status strip — small, honest, mono."""
    return request.app.state.chat_service.stats.snapshot()
