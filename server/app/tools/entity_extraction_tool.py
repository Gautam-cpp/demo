from langchain.tools import tool
from app.services.parser_service import parsed_messages

@tool
def entity_extraction() -> str:
    """Extract named entities (people, places, organizations, dates) from chat messages."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."

        entities = {}
        for m in msgs:
            words = m["message"].split()
            for w in words:
                clean = w.strip(".,!?;:\"'()[]{}@#")
                if clean and (clean[0].isupper() or clean.startswith("@") or clean.startswith("#")):
                    entities[clean] = entities.get(clean, 0) + 1

        top = sorted(entities.items(), key=lambda x: x[1], reverse=True)[:20]
        return "Top entities:\n" + "\n".join(f"  {name}: {count} times" for name, count in top)
    except Exception as e:
        return f"Error: {e}"
