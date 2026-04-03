from llama_index.retrievers.bm25 import BM25Retriever
from app.core.config import settings


def create_bm25_retriever(nodes):
    """Create a BM25 keyword-based retriever."""
    return BM25Retriever.from_defaults(
        nodes=nodes,
        similarity_top_k=settings.top_k,
    )
