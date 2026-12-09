"""Clinical guidelines chat assistant endpoint."""

from fastapi import APIRouter

from app.matching import answer_clinical_query
from app.schemas import ChatRequest, ChatResponse

router = APIRouter(prefix="/api/chat", tags=["Clinical Assistant"])


@router.post("", response_model=ChatResponse)
def clinical_chat(payload: ChatRequest) -> ChatResponse:
    """Answer questions grounded in the vetted NOTTO/THOTA clinical guidelines."""
    reply, source = answer_clinical_query(payload.query)
    return ChatResponse(reply=reply, source=source)
