from langchain.tools import tool
from collections import Counter
from app.services.parser_service import parsed_messages

@tool
def readability_analysis() -> str:
    """Analyze message readability: average word length, sentence count, vocabulary richness."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."
        all_text = " ".join(m["message"] for m in msgs)
        words = all_text.split()
        unique = set(w.lower() for w in words)
        avg_word_len = sum(len(w) for w in words) / len(words) if words else 0
        lexical_diversity = len(unique) / len(words) if words else 0
        return f"Readability:\n  Avg word length: {round(avg_word_len, 2)}\n  Vocabulary size: {len(unique)}\n  Lexical diversity: {round(lexical_diversity, 3)}\n  Total messages: {len(msgs)}\n  Total words: {len(words)}"
    except Exception as e:
        return f"Error: {e}"
