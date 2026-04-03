from pydantic import BaseModel, Field


class UploadResponse(BaseModel):
    success: bool
    message: str
    messages_count: int = 0
    indexed: bool = False


class ChatRequest(BaseModel):
    query: str = Field(..., min_length=1, description="User query about the chat data")


class ChatResponse(BaseModel):
    response: str
    tools_used: list[str] = []
    context_count: int = 0
