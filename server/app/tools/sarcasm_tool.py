from langchain.tools import tool
from app.core.llm_provider import get_llm
from app.core.config import settings
from app.services.parser_service import parsed_messages

@tool
def sarcasm_detection() -> str:
    """Detect sarcasm and ironic language in WhatsApp messages."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."

        sample = "\n".join(f"{m['sender']}: {m['message']}" for m in msgs[:50])
        llm = get_llm()
        result = llm.invoke(f"Identify messages that appear sarcastic or ironic in this chat. List message content and sender:\n\n{sample}")
        return result.content
    except Exception as e:
        return f"Error: {e}"
