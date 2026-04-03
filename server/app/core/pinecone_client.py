import logging
from pinecone import Pinecone, ServerlessSpec
from app.core.config import settings

logger = logging.getLogger(__name__)
_pc = None
_index = None


def get_pinecone() -> Pinecone:
    global _pc
    if _pc is None:
        _pc = Pinecone(api_key=settings.pinecone_api_key)
    return _pc


def get_index():
    global _index
    if _index is None:
        pc = get_pinecone()
        try:
            _index = pc.Index(settings.pinecone_index_name)
        except Exception:
            logger.info(f"Index {settings.pinecone_index_name} not found. Creating...")
            pc.create_index(
                name=settings.pinecone_index_name,
                dimension=settings.pinecone_dimension,
                metric="cosine",
                spec=ServerlessSpec(cloud="aws", region="us-east-1"),
            )
            _index = pc.Index(settings.pinecone_index_name)
    return _index


def reset_index():
    global _index
    pc = get_pinecone()
    if settings.pinecone_index_name in pc.list_indexes().names():
        pc.delete_index(settings.pinecone_index_name)
    _index = None
