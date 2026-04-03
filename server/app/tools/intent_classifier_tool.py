from langchain.tools import tool
from app.core.llm_provider import get_llm
from app.core.config import settings
from app.services.parser_service import parsed_messages

INTENT_CATEGORIES = """question, greeting, statement, request, opinion, command, humor, frustration, agreement, disagreement, plan, appreciation, complaint, joke, announcement, reflection, farewell"""

@tool
def intent_classification(user: str = "") -> str:
    """Classify the intent of chat messages. Intents: question, greeting, statement, request, opinion, command, humor, frustration, agreement, disagreement, plan, appreciation, complaint, joke, announcement, reflection, farewell. Optionally filter by user."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."
        if user:
            msgs = [m for m in msgs if m["sender"] == user]

        sample = "\n".join(f"{m['sender']}: {m['message']}" for m in msgs[:40])
        llm = get_llm()
        result = llm.invoke(f"Classify the intent of each message. Use categories: {INTENT_CATEGORIES}\nFormat: sender -> intent (one per line)\n\n{sample}")
        return result.content
    except Exception as e:
        return f"Error: {e}"
