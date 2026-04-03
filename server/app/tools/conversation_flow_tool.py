from langchain.tools import tool
from app.services.parser_service import parsed_messages

@tool
def conversation_flow() -> str:
    """Analyze conversation flow patterns: who initiates, who responds, turn-taking patterns."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."
        initiations = {}
        prev_sender = None
        for m in msgs:
            sender = m["sender"]
            if prev_sender != sender:
                initiations[sender] = initiations.get(sender, 0) + 1
            prev_sender = sender
        out = "Conversation initiations:\n"
        for u, c in sorted(initiations.items(), key=lambda x: x[1], reverse=True):
            out += f"  {u}: {c} turns\n"
        return out
    except Exception as e:
        return f"Error: {e}"
