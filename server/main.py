import os
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.upload import router as upload_router
from app.api.chat import router as chat_router

# Logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("WhatsApp Chat Analyzer RAG system starting up")
    yield
    logger.info("Shutting down")


app = FastAPI(
    title="WhatsApp Chat Analyzer RAG",
    description="Backend-only RAG system for WhatsApp chat analysis with hybrid retrieval and tool-augmented reasoning",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(upload_router)
app.include_router(chat_router)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.get("/")
async def root():
    return {
        "service": "WhatsApp Chat Analyzer RAG",
        "version": "1.0.0",
        "endpoints": {
            "POST /upload": "Upload a WhatsApp .txt file for indexing",
            "POST /chat": "Query the indexed chat data with tool-augmented reasoning",
            "GET /health": "Health check",
        },
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )
