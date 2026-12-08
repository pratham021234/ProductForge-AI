import os
import uuid
import logging
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import UploadFile, BackgroundTasks

from app.db.session import AsyncSessionLocal
from app.modules.knowledge_base.repository import document_repo, chunk_repo
from app.modules.knowledge_base.ingestion import extract_text_from_file
from app.modules.knowledge_base.chunking import chunk_text
from app.modules.knowledge_base.embeddings import generate_embedding
from app.modules.knowledge_base.qdrant import get_qdrant_client
from qdrant_client.http import models

logger = logging.getLogger(__name__)


async def process_document_background(
    document_id: uuid.UUID,
    file_path: str,
    filename: str,
    collection_name: str,
):
    """Run background document indexing using its own independent AsyncSession."""
    async with AsyncSessionLocal() as db:
        document = None
        try:
            document = await document_repo.get(db, id=document_id)
            if not document:
                return

            document.status = "Processing"
            await db.commit()

            text = extract_text_from_file(file_path, filename)
            chunks = chunk_text(text)

            qdrant_client = get_qdrant_client()
            points = []
            db_chunks = []

            for i, chunk in enumerate(chunks):
                embedding = generate_embedding(chunk)
                point_id = str(uuid.uuid4())

                points.append(
                    models.PointStruct(
                        id=point_id,
                        vector=embedding,
                        payload={
                            "project_id": str(document.project_id),
                            "organization_id": str(document.organization_id),
                            "document_id": str(document.id),
                            "document_type": document.document_type,
                            "chunk_index": i,
                            "source_title": document.title,
                            "text": chunk,
                        },
                    )
                )

                db_chunks.append(
                    {
                        "document_id": document.id,
                        "chunk_index": i,
                        "chunk_text": chunk,
                        "embedding_id": point_id,
                        "token_count": len(chunk.split()),
                    }
                )

            if points:
                qdrant_client.upsert(collection_name=collection_name, points=points)
                for dc in db_chunks:
                    await chunk_repo.create(db, obj_in=dc)

            document.status = "Indexed"
            await db.commit()

        except Exception as e:
            logger.error(f"Error processing document {document_id}: {str(e)}")
            if document is not None:
                document.status = "Failed"
                document.error_message = str(e)
                await db.commit()


async def upload_document(
    db: AsyncSession,
    project_id: uuid.UUID,
    organization_id: uuid.UUID,
    user_id: uuid.UUID,
    file: UploadFile,
    title: str,
    document_type: str,
    background_tasks: BackgroundTasks,
):
    upload_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../uploads")
    os.makedirs(upload_dir, exist_ok=True)

    safe_filename = os.path.basename(file.filename or "document.bin")
    file_path = os.path.join(upload_dir, f"{uuid.uuid4()}_{safe_filename}")

    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)

    file_size = len(content)

    document = await document_repo.create(
        db,
        obj_in={
            "organization_id": organization_id,
            "project_id": project_id,
            "title": title,
            "document_type": document_type,
            "file_name": safe_filename,
            "file_size": file_size,
            "storage_path": file_path,
            "uploaded_by": user_id,
            "status": "Pending",
        },
    )

    collection = "market_research" if "Market" in document_type else "competitor_research"

    # Never pass request-scoped `db` into background tasks
    background_tasks.add_task(
        process_document_background,
        document.id,
        file_path,
        safe_filename,
        collection,
    )

    return document
