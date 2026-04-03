from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    openrouter_api_key: str
    fireworks_api_key: str
    pinecone_api_key: str
    pinecone_index_name: str = "wca-index"
    openrouter_model: str = "qwen/qwen3.6-plus:free"
    fireworks_embedding_model: str = "nomic-ai/nomic-embed-text-v1.5"
    pinecone_dimension: int = 768
    chunk_size: int = 512
    chunk_overlap: int = 64
    top_k: int = 5

    class Config:
        env_file = ".env"


settings = Settings()
