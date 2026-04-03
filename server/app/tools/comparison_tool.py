from langchain.tools import tool
import logging
from app.services.parser_service import parsed_messages

logger = logging.getLogger(__name__)


@tool
def user_comparison(user1: str, user2: str) -> str:
    """Compare two users' activity in WhatsApp chat. Returns message counts, average length, and dominance metrics."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."

        u1, u2 = [m for m in msgs if m["sender"] == user1], [m for m in msgs if m["sender"] == user2]
        if not u1 or not u2:
            return f"User not found. Available: {', '.join(set(m['sender'] for m in msgs))}"

        u1_len = [len(m["message"].split()) for m in u1 if m["message"].strip()]
        u2_len = [len(m["message"].split()) for m in u2 if m["message"].strip()]

        return (
            f"Comparison: {user1} vs {user2}\n"
            f"  {user1}: {len(u1)} msgs, avg {round(sum(u1_len)/len(u1_len),1) if u1_len else 0} words/msg\n"
            f"  {user2}: {len(u2)} msgs, avg {round(sum(u2_len)/len(u2_len),1) if u2_len else 0} words/msg\n"
            f"  Dominant: {user1} ({round(len(u1)/(len(u1)+len(u2))*100)}%)" if len(u1) > len(u2)
            else f"  Dominant: {user2}"
        )
    except Exception as e:
        return f"Error: {e}"
