from llama_index.embeddings.fireworks import FireworksEmbedding
from app.core.config import settings


def get_embeddings() -> FireworksEmbedding:
    return FireworksEmbedding(
        embed_batch_size=256,
        api_key=settings.fireworks_api_key,
        dimensions=settings.pinecone_dimension,
    )
