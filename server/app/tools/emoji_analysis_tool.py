from langchain.tools import tool
from collections import Counter
import emoji
import logging
from app.services.parser_service import parsed_messages

logger = logging.getLogger(__name__)

@tool
def emoji_analysis(scope: str = "overall") -> str:
    """Analyze emoji usage in chat. Scope: 'overall', 'per_user'. Returns most used emojis."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."

        all_emojis = []
        per_user = {}
        for m in msgs:
            emojis_found = [c for c in m["message"] if c in emoji.EMOJI_DATA]
            all_emojis.extend(emojis_found)
            if emojis_found:
                per_user.setdefault(m["sender"], []).extend(emojis_found)

        if not all_emojis:
            return "No emojis found in this chat."

        top = Counter(all_emojis).most_common(10)
        out = f"Top emojis: {', '.join(f'{e}({c})' for e, c in top)}\n"
        if scope == "per_user":
            out += "Per-user:\n"
            for u, elist in per_user.items():
                top_u = Counter(elist).most_common(3)
                out += f"  {u}: {' '.join(e[0] for e in top_u)}\n"
        return out
    except Exception as e:
        return f"Error: {e}"
