from langchain.tools import tool
from app.services.parser_service import parsed_messages

@tool
def conversation_streak() -> str:
    """Find longest conversation streaks and longest inactive periods."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."

        current = 1
        max_streak = 1
        max_date = msgs[0].get("date", "?")
        dates = []
        streak_dates = {msgs[0].get("date","?"):1}
        for i in range(1, len(msgs)):
            d = msgs[i].get("date","?")
            if d == msgs[i-1].get("date","?"):
                current += 1
            else:
                streak_dates[d] = streak_dates.get(d, 1)
                current = 1
            if current > max_streak:
                max_streak = current
                max_date = d

        out = f"Longest streak: {max_streak} consecutive messages on {max_date}\n"
        top = sorted(streak_dates.items(), key=lambda x: x[1], reverse=True)[:5] if streak_dates else []
        if top:
            out += "Most active days:\n" + "\n".join(f"  {d}: {c} msgs" for d, c in top)
        return out
    except Exception as e:
        return f"Error: {e}"
