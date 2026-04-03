import logging
from llama_index.core import Document, Settings
from llama_index.core.node_parser import SemanticSplitterNodeParser, SentenceSplitter
from llama_index.core import VectorStoreIndex
from llama_index.vector_stores.pinecone import PineconeVectorStore
from llama_index.core.storage.index_store import SimpleIndexStore
from app.core.embedding_provider import get_embeddings
from app.core.pinecone_client import get_index
from app.core.config import settings

logger = logging.getLogger(__name__)


def build_documents(messages: list) -> list:
    """Convert parsed messages into LlamaIndex Documents with metadata."""
    docs = []
    for m in messages:
        text = f"{m['sender']}: {m['message']}"
        docs.append(Document(
            text=text,
            metadata={
                "sender": m.get("sender", "unknown"),
                "date": m.get("date", "unknown"),
                "time": m.get("time", "unknown"),
                "message_length": m.get("message_length", 0),
                "word_count": m.get("word_count", 0),
                "timestamp": m.get("timestamp", ""),
            }
        ))
    return docs


def index_documents(messages: list) -> VectorStoreIndex:
    """Index documents using semantic chunking and store in Pinecone."""
    embed_model = get_embeddings()
    Settings.embed_model = embed_model

    docs = build_documents(messages)
    logger.info(f"Building {len(docs)} documents for indexing")

    # Semantic chunking with sliding window fallback
    splitter = SemanticSplitterNodeParser(
        buffer_size=settings.chunk_overlap,
        breakpoint_percentile_threshold=85,
        embed_model=embed_model,
    )

    pinecone_index = get_index()
    vector_store = PineconeVectorStore(pinecone_index=pinecone_index)

    # Batch index with SentenceSplitter for reliability
    sent_splitter = SentenceSplitter(
        chunk_size=settings.chunk_size,
        chunk_overlap=settings.chunk_overlap,
    )

    index = VectorStoreIndex.from_documents(
        docs,
        vector_store=vector_store,
        transformations=[sent_splitter],
        embed_model=embed_model,
    )
    logger.info(f"Successfully indexed {len(docs)} documents")
    return index
