from langchain.tools import tool
from collections import Counter
from app.core.config import settings
from app.services.parser_service import parsed_messages
from app.core.llm_provider import get_llm

@tool
def topic_detection(n_topics: int = 5) -> str:
    """Detect main topics discussed in the chat using keyword clustering."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."

        all_text = " ".join(m["message"] for m in msgs if m["message"].strip())
        llm = get_llm()
        result = llm.invoke(f"Identify the top {n_topics} main topics discussed in this WhatsApp chat. List each topic with 2-3 keywords:\n\n{all_text[:3000]}")
        return result.content
    except Exception as e:
        return f"Error: {e}"
