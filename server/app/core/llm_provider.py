
from langchain_openrouter import ChatOpenRouter
from app.core.config import settings


def get_llm() -> ChatOpenRouter:
    return ChatOpenRouter(
        model=settings.openrouter_model,
        api_key=settings.openrouter_api_key,
        temperature=0,

    )

