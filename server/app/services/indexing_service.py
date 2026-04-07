import logging
import time
from llama_index.core import Document, Settings
from llama_index.core.node_parser import SentenceSplitter
from llama_index.core import VectorStoreIndex
from llama_index.vector_stores.pinecone import PineconeVectorStore
from app.core.embedding_provider import get_embeddings
from app.core.pinecone_client import get_index
from app.core.config import settings

logger = logging.getLogger(__name__)


def build_documents(messages: list, file_name: str) -> list:
    """Convert parsed messages into LlamaIndex Documents with metadata."""
    docs = []
    created_at = int(time.time() * 1000)
    for m in messages:
        text = f"{m['sender']}: {m['message']}"
        docs.append(Document(
            text=text,
            metadata={
                "file_name": file_name,
                "created_at": created_at,
                "sender": m.get("sender", "unknown"),
                "date": m.get("date", "unknown"),
                "time": m.get("time", "unknown"),
                "message_length": m.get("message_length", 0),
                "word_count": m.get("word_count", 0),
                "timestamp": m.get("timestamp", ""),
            }
        ))
    return docs


def index_documents(messages: list, file_name: str = "unknown") -> VectorStoreIndex:
    """Index documents using SentenceSplitter and store in Pinecone."""
    embed_model = get_embeddings()
    Settings.embed_model = embed_model

    docs = build_documents(messages, file_name)
    logger.info(f"Building {len(docs)} documents for indexing")

    pinecone_index = get_index()
    vector_store = PineconeVectorStore(
        pinecone_index=pinecone_index,
        namespace=file_name
    )

    splitter = SentenceSplitter(
        chunk_size=settings.chunk_size,
        chunk_overlap=settings.chunk_overlap,
    )

    index = VectorStoreIndex.from_documents(
        docs,
        vector_store=vector_store,
        transformations=[splitter],
        embed_model=embed_model,
    )
    logger.info(f"Successfully indexed {len(docs)} documents")
    return index
