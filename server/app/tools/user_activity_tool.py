from langchain.tools import tool
from collections import Counter
from app.services.parser_service import parsed_messages

@tool
def user_activity() -> str:
    """Activity ranking for all users: message count, contribution %, unique words."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."
        total = len(msgs)
        counts = Counter(m["sender"] for m in msgs)
        unique = {}
        for m in msgs:
            unique.setdefault(m["sender"], set()).update(m["message"].lower().split())
        out = "User activity ranking:\n"
        for u, c in counts.most_common():
            pct = round(c/total*100,1)
            out += f"  {u}: {c} msgs ({pct}%), {len(unique.get(u,[]))} unique words\n"
        return out
    except Exception as e:
        return f"Error: {e}"
