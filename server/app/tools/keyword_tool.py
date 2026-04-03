from langchain.tools import tool
from collections import Counter
import logging
from app.services.parser_service import parsed_messages

logger = logging.getLogger(__name__)
STOPWORDS = {"a", "an", "the", "is", "are", "was", "were", "be", "been", "being", "have", "has", "had", "do", "does", "did", "will", "would", "could", "should", "may", "might", "shall", "can", "need", "must", "ought", "i", "me", "you", "he", "him", "she", "her", "it", "we", "us", "they", "them", "my", "your", "his", "its", "our", "their", "this", "that", "these", "those", "what", "which", "who", "whom", "how", "when", "where", "why", "and", "but", "or", "nor", "so", "yet", "to", "for", "of", "in", "on", "at", "by", "with", "about", "between", "into", "through", "during", "before", "after", "above", "below", "from", "up", "down", "out", "off", "over", "under", "again", "further", "then", "once", "also", "just", "very", "only", "even", "well", "back", "still", "now", "here", "there", "like", "said", "say", "got", "get", "im", "ive", "dont", "wont", "cant", "isnt", "wasnt", "arent", "havent", "hasnt", "hadnt"}


@tool
def keyword_extraction(top_n: int = 15) -> str:
    """Extract top keywords from WhatsApp chat using TF-IDF-like frequency analysis."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."

        all_words = []
        for m in msgs:
            words = m["message"].lower().split()
            cleaned = [w.strip(".,!?;:\"'()[]{}@#") for w in words if w.strip().lower() not in STOPWORDS and len(w) > 2 and w.isalpha()]
            all_words.extend(cleaned)

        counter = Counter(all_words)
        top = counter.most_common(top_n)
        return f"Top {top_n} keywords:\n" + "\n".join(f"  {i+1}. {w}: {c}" for i, (w, c) in enumerate(top))
    except Exception as e:
        return f"Error: {e}"
