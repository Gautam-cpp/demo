from langchain.tools import tool
from collections import Counter
from app.services.parser_service import parsed_messages

@tool
def trend_analysis() -> str:
    """Analyze trends in messaging: activity over time, engagement patterns."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."
        day_counts = Counter(m.get("date","?") for m in msgs)
        sorted_days = sorted(day_counts.items())
        if not sorted_days:
            return "No date data."
        trend = sorted_days[:5]
        return f"Activity trend (day -> messages):\n" + "\n".join(f"  {d}: {c}" for d, c in sorted_days[:10])
    except Exception as e:
        return f"Error: {e}"
