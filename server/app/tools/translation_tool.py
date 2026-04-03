from langchain.tools import tool
from app.core.llm_provider import get_llm
from app.core.config import settings
from app.services.parser_service import parsed_messages

@tool
def translation_tool(target_language: str = "English", sample_size: int = 5) -> str:
    """Translate non-English messages to the target language. Returns sample_size translated examples."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."

        llm = get_llm()
        out = []
        count = 0
        for m in msgs:
            if count >= sample_size:
                break
            text = m["message"].strip()
            if len(text) < 3:
                continue
            result = llm.invoke(f"Translate this to {target_language}. Only return the translation:\n\n{text}")
            translated = result.content.strip()
            if translated.lower() != text.lower():
                out.append(f'{m["sender"]}: "{text[:80]}" -> "{translated}"')
                count += 1

        if not out:
            return "All messages appear to already be in the target language."
        return "Translations:\n" + "\n".join(f"  {line}" for line in out)
    except Exception as e:
        return f"Error: {e}"
