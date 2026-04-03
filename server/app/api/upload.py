import os
import logging
import tempfile
from fastapi import APIRouter, UploadFile, File, HTTPException
from app.schemas.chat_schema import UploadResponse
from app.services.ingestion_service import read_and_parse
from app.services.indexing_service import index_documents
from app.services.retrieval_service import clear_active_retriever
from app.core.pinecone_client import reset_index

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/upload", response_model=UploadResponse)
async def upload_chat(file: UploadFile = File(...)):
    """Upload a WhatsApp .txt chat export for indexing."""
    if not file.filename.endswith(".txt"):
        raise HTTPException(status_code=400, detail="Only .txt files are supported")

    try:
        # Read file content
        content = await file.read()
        text = content.decode("utf-8")

        # Save temporarily
        with tempfile.NamedTemporaryFile(mode="w", suffix=".txt", delete=False, encoding="utf-8") as tmp:
            tmp.write(text)
            tmp_path = tmp.name

        try:
            # Parse
            messages = read_and_parse(tmp_path)
            if not messages:
                raise HTTPException(status_code=400, detail="No valid messages found in the file")

            logger.info(f"Parsed {len(messages)} messages")

            # Reset previous index
            try:
                reset_index()
            except Exception as e:
                logger.warning(f"Index reset warning: {e}")

            clear_active_retriever()

            # Index
            index_documents(messages)
            logger.info(f"Indexed {len(messages)} messages successfully")

            return UploadResponse(
                success=True,
                message=f"Successfully uploaded and indexed {len(messages)} messages",
                messages_count=len(messages),
                indexed=True,
            )
        finally:
            os.unlink(tmp_path)

    except HTTPException:
        raise
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="File must be valid UTF-8 text")
    except Exception as e:
        logger.exception("Upload failed")
        raise HTTPException(status_code=500, detail=f"Indexing failed: {str(e)}")
