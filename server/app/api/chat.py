import logging
from fastapi import APIRouter, HTTPException
from app.schemas.chat_schema import ChatRequest, ChatResponse
from app.services.agent_service import agent_query
from app.services.parser_service import parsed_messages

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
async def chat_query(request: ChatRequest):
    """Query the chat analyzer with tool-augmented RAG."""
    messages = parsed_messages.get()
    if not messages:
        raise HTTPException(status_code=400, detail="No chat data loaded. Upload a file first.")

    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")

    try:
        result = agent_query(request.query, messages)
        return ChatResponse(**result)
    except Exception as e:
        logger.exception("Chat query failed")
        raise HTTPException(status_code=500, detail=f"Query failed: {str(e)}")
