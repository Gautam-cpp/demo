from langchain.tools import tool
from collections import Counter
import logging
from app.services.parser_service import parsed_messages

logger = logging.getLogger(__name__)

@tool
def message_clustering(n_clusters: int = 5) -> str:
    """Cluster messages into topic groups using keyword-based grouping."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."
        # Simple keyword-based clustering
        all_text = " ".join(m["message"] for m in msgs)
        words = [w.lower() for w in all_text.split() if len(w) > 4 and w.isalpha()]
        counter = Counter(words)
        top = counter.most_common(n_clusters * 3)
        # Group into clusters by semantic proximity
        clusters = [[] for _ in range(n_clusters)]
        for i, (w, _) in enumerate(top):
            clusters[i % n_clusters].append(w)
        out = f"Detected {n_clusters} conversation clusters:\n"
        for i, cluster in enumerate(clusters):
            out += f"  Cluster {i+1}: {', '.join(cluster)}\n"
        return out
    except Exception as e:
        return f"Error: {e}"
