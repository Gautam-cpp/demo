from langchain.tools import tool
from langchain_openai import ChatOpenAI
from app.core.config import settings
from app.core.llm_provider import get_llm
from app.services.parser_service import parsed_messages

@tool
def chat_question_answering(question: str) -> str:
    """Ask a direct question about the chat content and get an answer based on the full message history."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."
        context = "\n".join(f'{m.get("date","")} {m.get("time","")} {m["sender"]}: {m["message"]}' for m in msgs[:200])
        llm = get_llm()
        prompt = f"Based on the following WhatsApp chat log, answer this question: {question}\n\nChat data:\n{context}"
        result = llm.invoke(prompt)
        return result.content
    except Exception as e:
        return f"Error: {e}"
