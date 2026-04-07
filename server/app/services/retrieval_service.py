import logging
from llama_index.core import Settings, VectorStoreIndex
from llama_index.core import get_response_synthesizer
from llama_index.core.query_engine import RetrieverQueryEngine
from llama_index.retrievers.bm25 import BM25Retriever
from llama_index.vector_stores.pinecone import PineconeVectorStore
from llama_index.core.node_parser import SentenceSplitter
from llama_index.core.schema import TextNode
from llama_index.core import Document
from app.core.embedding_provider import get_embeddings
from app.core.pinecone_client import get_index
from app.core.config import settings

logger = logging.getLogger(__name__)

_active_retriever = None
_indexed_nodes = []


def _build_nodes_from_messages(messages: list):
    """Create indexed nodes from raw messages for retrieval."""
    global _indexed_nodes
    docs = []
    for m in messages:
        text = f"{m['sender']}: {m['message']}"
        docs.append(Document(
            text=text,
            metadata={k: v for k, v in m.items() if k not in ("sender", "message")},
        ))
    splitter = SentenceSplitter(
        chunk_size=settings.chunk_size,
        chunk_overlap=settings.chunk_overlap,
    )
    _indexed_nodes = splitter.get_nodes_from_documents(docs)
    return _indexed_nodes


def _reciprocal_rerank(retrievers, query: str, top_k: int):
    """Manual RRF — no LLM dependency."""
    result_maps = []
    for retriever in retrievers:
        nodes = retriever.retrieve(query)
        rank_map = {node.node.id_: (i + 1, node) for i, node in enumerate(nodes)}
        result_maps.append(rank_map)

    # RRF scoring: sum of 1 / (k + rank)
    scores = {}
    node_map = {}
    for rank_map in result_maps:
        for node_id, (rank, node_with_score) in rank_map.items():
            score = 1.0 / (60 + rank)
            scores[node_id] = scores.get(node_id, 0.0) + score
            node_map[node_id] = node_with_score

    # Sort by RRF score descending
    ranked = sorted(scores.items(), key=lambda x: x[1], reverse=True)[:top_k]
    nodes = [node_map[nid] for nid, _ in ranked]
    return nodes


class HybridRetriever:
    """BM25 + Vector with manual Reciprocal Rank Fusion."""

    def __init__(self, vector_retriever, bm25_retriever, top_k: int):
        self._retrievers = [vector_retriever, bm25_retriever]
        self._top_k = top_k

    def retrieve(self, query: str):
        return _reciprocal_rerank(self._retrievers, query, self._top_k)


def get_hybrid_retriever(messages: list):
    """Build a hybrid retriever with BM25 + Vector + RRF."""
    global _active_retriever, _indexed_nodes
    if _active_retriever is not None:
        return _active_retriever

    Settings.embed_model = get_embeddings()

    pinecone_index = get_index()
    file_name = messages[0].get("file_name", "unknown") if messages else "unknown"
    vector_store = PineconeVectorStore(
        pinecone_index=pinecone_index,
        namespace=file_name
    )

    try:
        vector_index = VectorStoreIndex.from_vector_store(vector_store, embed_model=get_embeddings())
        vector_retriever = vector_index.as_retriever(similarity_top_k=settings.top_k)
    except Exception:
        logger.warning("Could not load vector index from Pinecone")
        nodes = _build_nodes_from_messages(messages) if not _indexed_nodes else _indexed_nodes
        vector_index = VectorStoreIndex(nodes, embed_model=get_embeddings())
        vector_retriever = vector_index.as_retriever(similarity_top_k=settings.top_k)

    nodes = _indexed_nodes if _indexed_nodes else _build_nodes_from_messages(messages)
    bm25_retriever = BM25Retriever.from_defaults(
        nodes=nodes,
        similarity_top_k=settings.top_k,
    )

    retriever = HybridRetriever(vector_retriever, bm25_retriever, settings.top_k)

    _active_retriever = retriever
    return retriever


def query_with_context(retriever, query: str) -> dict:
    """Query the hybrid retriever and return context + nodes."""
    nodes_with_score = retriever.retrieve(query)
    if not nodes_with_score:
        return {"context": "No relevant context found.", "nodes": [], "count": 0}

    context = "\n\n".join(n.get_content() for n in nodes_with_score)
    return {
        "context": context,
        "nodes": nodes_with_score,
        "count": len(nodes_with_score),
    }


def clear_active_retriever():
    """Clear cached retriever (called on new file upload)."""
    global _active_retriever, _indexed_nodes
    _active_retriever = None
    _indexed_nodes = []
