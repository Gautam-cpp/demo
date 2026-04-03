from langchain.tools import tool
from app.core.llm_provider import get_llm
import logging

from langchain_openrouter import ChatOpenRouter
from app.core.config import settings
from app.services.parser_service import parsed_messages

logger = logging.getLogger(__name__)





@tool
def chat_summary(scope: str = "global", user: str = "", start_date: str = "", end_date: str = "", topic: str = "") -> str:
    """Summarize WhatsApp chat. Scope: 'global', 'per_user' (requires user), 'time_range' (requires start_date/end_date YYYY-MM-DD), 'topic' (requires topic)."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."

        if scope == "per_user":
            msgs = [m for m in msgs if m["sender"] == user]
        elif scope == "time_range":
            msgs = [m for m in msgs if start_date <= m.get("date", "") <= end_date]

        text = "\n".join(f"{m['sender']}: {m['message']}" for m in msgs[:100])
        if not text.strip():
            return "No messages found for given filter."

        llm = get_llm()
        prompt = f"Summarize this WhatsApp chat conversation concisely:\n\n{text}"
        if scope == "topic":
            prompt = f"Extract and summarize messages related to '{topic}':\n\n{text}"
        result = llm.invoke(prompt)
        return result.content
    except Exception as e:
        return f"Error: {e}"
