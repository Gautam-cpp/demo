from app.retrievers.bm25_retriever import create_bm25_retriever
from app.retrievers.vector_retriever import create_vector_retriever
from app.core.config import settings


def create_hybrid_retriever(nodes):
    """Create a hybrid retriever combining BM25 + Vector with Reciprocal Rank Fusion."""
    from app.services.retrieval_service import HybridRetriever

    bm25 = create_bm25_retriever(nodes)
    vector = create_vector_retriever()

    retriever = HybridRetriever(vector, bm25, settings.top_k)

    return retriever
