from langchain.tools import tool
from app.services.parser_service import parsed_messages

TOXIC_KEYWORDS = ["fuck", "shit", "stupid", "idiot", "dumb", "hate", "ugly", "wtf", "dammit", "damn", "shut", "kill", "die", "ass", "bitch", "crap", "bullshit"]

@tool
def toxicity_detection(scope: str = "overall") -> str:
    """Detect toxic or hostile messages in chat. Scope: 'overall', 'per_user'."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."

        user_toxic = {}
        for m in msgs:
            text = m["message"].lower()
            hits = [w for w in TOXIC_KEYWORDS if w in text]
            if hits:
                user_toxic.setdefault(m["sender"], []).append({"msg": m["message"][:80], "words": hits})

        if not user_toxic:
            return "No toxic language detected."

        if scope == "per_user":
            out = []
            for u, items in user_toxic.items():
                out.append(f"{u}: {len(items)} toxic message(s)")
                for item in items[:3]:
                    out.append(f'  "{item["msg"]}" -> [{", ".join(item["words"])}]')
            return "\n".join(out)

        total_toxic = sum(len(v) for v in user_toxic.values())
        pct = round(total_toxic / len(msgs) * 100, 2)
        return f"Found {total_toxic} message(s) with toxic language ({pct}% of all messages). Users: {', '.join(user_toxic.keys())}"
    except Exception as e:
        return f"Error: {e}"
