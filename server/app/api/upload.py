import os
import logging
import tempfile
from fastapi import APIRouter, UploadFile, File, HTTPException, BackgroundTasks
from app.schemas.chat_schema import UploadResponse
from app.services.ingestion_service import read_and_parse
from app.services.indexing_service import index_documents
from app.services.retrieval_service import clear_active_retriever
from app.core.pinecone_client import delete_file_vectors, has_recent_index, register_namespace_upload, clean_old_namespaces

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/upload", response_model=UploadResponse)
async def upload_chat(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    """Upload a WhatsApp .txt chat export for indexing."""
    if not file.filename.endswith(".txt"):
        raise HTTPException(status_code=400, detail="Only .txt files are supported")

    try:
        file_name = file.filename

        # Skip if same file was indexed within the last 24 hours
        if has_recent_index(file_name):
            logger.info(f"Skipping index — {file_name} already indexed within 24h")
            return UploadResponse(
                success=True,
                message=f"File '{file_name}' was already indexed within the last 24 hours, skipping",
                messages_count=0,
                indexed=False,
            )

        # Read file content
        content = await file.read()
        text = content.decode("utf-8")

        # Save temporarily
        with tempfile.NamedTemporaryFile(mode="w", suffix=".txt", delete=False, encoding="utf-8") as tmp:
            tmp.write(text)
            tmp_path = tmp.name

        try:
            # Parse
            messages = read_and_parse(tmp_path, file_name)
            if not messages:
                raise HTTPException(status_code=400, detail="No valid messages found in the file")

            logger.info(f"Parsed {len(messages)} messages")

            # Delete old vectors for this file if they exist (older than 24h)
            try:
                delete_file_vectors(file_name)
            except Exception as e:
                logger.warning(f"Delete old vectors warning: {e}")

            clear_active_retriever()

            # Index
            index_documents(messages, file_name=file_name)
            
            # Register for expiry and trigger cleanup
            register_namespace_upload(file_name)
            background_tasks.add_task(clean_old_namespaces)
            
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
