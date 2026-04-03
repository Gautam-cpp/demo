from langchain.tools import tool
from collections import Counter
from app.services.parser_service import parsed_messages

@tool
def response_time_analysis(scope: str = "overall") -> str:
    """Analyze response times between messages. Scope: 'overall', 'per_user'."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."

        import re
        def _parse_minute(t):
            try:
                parts = re.split(r'[:-]', t.strip())
                return int(parts[0])*60 + int(parts[1]) if len(parts) >= 2 else 0
            except:
                return 0

        times = [_parse_minute(m.get("time", "0:0")) for m in msgs]
        gaps = [abs(times[i] - times[i-1]) for i in range(1, len(times)) if times[i] and times[i-1]]
        if not gaps:
            return "Could not compute response times."
        avg = sum(gaps)/len(gaps)
        out = f"Average response time: {avg:.1f} minutes\n"
        out += f"Min: {min(gaps)} min, Max: {max(gaps)} min"
        if scope == "per_user":
            user_times = {}
            for i, m in enumerate(msgs):
                if i > 0 and m["sender"] != msgs[i-1]["sender"] and gaps[i-1]:
                    user_times.setdefault(m["sender"], []).append(gaps[i-1])
            out += "\n\nPer-user avg response times:\n"
            for u, t in user_times.items():
                out += f"  {u}: {sum(t)/len(t):.1f} min\n"
        return out
    except Exception as e:
        return f"Error: {e}"
