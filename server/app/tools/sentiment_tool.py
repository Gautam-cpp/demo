from textblob import TextBlob
from langchain.tools import tool
from typing import Optional
import logging
from app.services.parser_service import parsed_messages

logger = logging.getLogger(__name__)


@tool
def sentiment_analysis(scope: Optional[str] = "overall", user: Optional[str] = None) -> str:
    """Analyze sentiment of WhatsApp chat messages. Scope: 'overall', 'per_user', 'per_day'. Optionally filter by user."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."

        results = {}
        for sender in set(m["sender"] for m in msgs):
            user_msgs = [m for m in msgs if m["sender"] == sender]
            blobs = [TextBlob(m["message"]) for m in user_msgs if m["message"].strip()]
            if not blobs:
                continue
            avg_polarity = sum(b.sentiment.polarity for b in blobs) / len(blobs)
            avg_subjectivity = sum(b.sentiment.subjectivity for b in blobs) / len(blobs)
            label = "positive" if avg_polarity > 0.1 else ("negative" if avg_polarity < -0.1 else "neutral")
            if scope == "per_user":
                results[sender] = {"sentiment": label, "polarity": round(avg_polarity, 3), "subjectivity": round(avg_subjectivity, 3)}
            else:
                results[sender] = label

        if not results:
            return "No analyzable messages found."

        if scope == "per_user":
            return "\n".join(f"{k}: {v['sentiment']} (polarity={v['polarity']}, subjectivity={v['subjectivity']})" for k, v in results.items())
        if scope == "overall":
            all_pol = []
            for m in msgs:
                blob = TextBlob(m["message"])
                all_pol.append(blob.sentiment.polarity)
            avg = sum(all_pol) / len(all_pol)
            label = "positive" if avg > 0.1 else ("negative" if avg < -0.1 else "neutral")
            return f"Overall sentiment: {label} (avg polarity: {round(avg, 3)})"
        if scope == "per_day":
            day_sentiments = {}
            for m in msgs:
                d = m.get("date", "unknown")
                blob = TextBlob(m["message"])
                day_sentiments.setdefault(d, []).append(blob.sentiment.polarity)
            return "\n".join(f"{d}: avg polarity {round(sum(v)/len(v),3)} ({'positive' if sum(v)/len(v)>0.1 else 'negative' if sum(v)/len(v)<-0.1 else 'neutral'})" for d, v in day_sentiments.items())

        return str(results)
    except Exception as e:
        logger.error(f"Sentiment analysis failed: {e}")
        return f"Error: {e}"
