from langchain.tools import tool
import statistics
from app.services.parser_service import parsed_messages

@tool
def anomaly_detection() -> str:
    """Detect anomalies in chat activity: unusual message volume, outlier message lengths."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."
        lengths = [len(m["message"].split()) for m in msgs]
        if len(lengths) < 3:
            return "Too few messages for anomaly detection."
        mean = statistics.mean(lengths)
        stdev = statistics.stdev(lengths)
        outliers = [m for m in msgs if len(m["message"].split()) > mean + 2*stdev]
        day_counts = {}
        for m in msgs:
            d = m.get("date","?")
            day_counts[d] = day_counts.get(d, 0) + 1
        day_vals = list(day_counts.values())
        if len(day_vals) >= 2:
            d_mean = statistics.mean(day_vals)
            d_std = statistics.stdev(day_vals)
            anom_days = [d for d, c in day_counts.items() if c > d_mean + 2*d_std]
        else:
            anom_days = []
        out = f"Message length outliers (>2std): {len(outliers)} messages\n"
        if anom_days:
            out += f"Unusual activity days: {', '.join(anom_days)}\n"
        if outliers:
            out += "Top long messages:\n"
            for o in outliers[:3]:
                out += f"  {o['sender']}: {o['message'][:80]}...\n"
        return out
    except Exception as e:
        return f"Error: {e}"
