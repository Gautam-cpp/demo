import logging
import json
import os
import time
from pinecone import Pinecone, ServerlessSpec
from app.core.config import settings

REGISTRY_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "data", "index_registry.json")

def _load_registry():
    if not os.path.exists(REGISTRY_PATH):
        return {}
    with open(REGISTRY_PATH, "r") as f:
        try:
            return json.load(f)
        except json.JSONDecodeError:
            return {}

def _save_registry(registry):
    os.makedirs(os.path.dirname(REGISTRY_PATH), exist_ok=True)
    with open(REGISTRY_PATH, "w") as f:
        json.dump(registry, f)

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


def has_recent_index(file_name: str) -> bool:
    """Check if the file namespace exists and was updated within the last 24 hours."""
    # First check namespace exists
    index = get_index()
    try:
        stats = index.describe_index_stats()
        if file_name not in stats.get("namespaces", {}):
            return False
    except Exception as e:
        logger.warning(f"Could not describe stats: {e}")
        return False
        
    # Then check registry for timestamp
    registry = _load_registry()
    timestamp = registry.get(file_name, 0)
    cutoff = time.time() - (24 * 60 * 60)
    return timestamp >= cutoff


def delete_file_vectors(file_name: str) -> None:
    """Delete all vectors for a given filename namespace."""
    index = get_index()
    try:
        index.delete(delete_all=True, namespace=file_name)
        logger.info(f"Deleted vectors for namespace {file_name}")
    except Exception as e:
        logger.warning(f"No vectors found to delete for {file_name}: {e}")

def register_namespace_upload(file_name: str):
    """Record the upload time for a namespace to track 24h expiry."""
    registry = _load_registry()
    registry[file_name] = time.time()
    _save_registry(registry)

def clean_old_namespaces():
    """Delete namespaces older than 24 hours."""
    registry = _load_registry()
    cutoff = time.time() - (24 * 60 * 60)
    to_delete = []
    
    index = get_index()
    for fname, ts in registry.items():
        if ts < cutoff:
            try:
                index.delete(delete_all=True, namespace=fname)
                logger.info(f"Deleted expired namespace: {fname}")
            except Exception as e:
                logger.warning(f"Failed to delete expired namespace {fname}: {e}")
            to_delete.append(fname)
            
    if to_delete:
        for f in to_delete:
            del registry[f]
        _save_registry(registry)


def reset_index():
    global _index
    pc = get_pinecone()
    if settings.pinecone_index_name in pc.list_indexes().names():
        pc.delete_index(settings.pinecone_index_name)
    _index = None
