from llama_index.core import VectorStoreIndex
from llama_index.vector_stores.pinecone import PineconeVectorStore
from app.core.embedding_provider import get_embeddings
from app.core.pinecone_client import get_index
from app.core.config import settings


def create_vector_retriever():
    """Create a semantic vector retriever backed by Pinecone."""
    pinecone_index = get_index()
    vector_store = PineconeVectorStore(pinecone_index=pinecone_index)
    embed_model = get_embeddings()
    index = VectorStoreIndex.from_vector_store(vector_store, embed_model=embed_model)
    return index.as_retriever(similarity_top_k=settings.top_k)
