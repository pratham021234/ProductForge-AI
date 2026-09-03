import os
import uuid
import logging
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import UploadFile, BackgroundTasks

from app.modules.knowledge_base.repository import document_repo, chunk_repo, conversation_repo, message_repo
from app.modules.knowledge_base.schemas import KnowledgeDocumentCreate
from app.modules.knowledge_base.ingestion import extract_text_from_file
from app.modules.knowledge_base.chunking import chunk_text
from app.modules.knowledge_base.embeddings import generate_embedding
from app.modules.knowledge_base.qdrant import get_qdrant_client
from qdrant_client.http import models

logger = logging.getLogger(__name__)

async def process_document_background(
    db: AsyncSession,
    document_id: uuid.UUID,
    file_path: str,
    filename: str,
    collection_name: str
):
    try:
        document = await document_repo.get(db, id=document_id)
        if not document:
            return
            
        document.status = "Processing"
        await db.commit()

        # 1. Extract Text
        text = extract_text_from_file(file_path, filename)
        
        # 2. Chunk Text
        chunks = chunk_text(text)
        
        # 3. Embed & Store
        qdrant_client = get_qdrant_client()
        points = []
        db_chunks = []
        
        for i, chunk in enumerate(chunks):
            embedding = generate_embedding(chunk)
            point_id = str(uuid.uuid4())
            
            # Prepare for Qdrant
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
                        "text": chunk
                    }
                )
            )
            
            # Prepare for PostgreSQL
            db_chunks.append({
                "document_id": document.id,
                "chunk_index": i,
                "chunk_text": chunk,
                "embedding_id": point_id,
                "token_count": len(chunk.split()) # roughly
            })
            
        # Batch insert into Qdrant
        if points:
            qdrant_client.upsert(
                collection_name=collection_name,
                points=points
            )
            
            # Batch insert into Postgres
            for dc in db_chunks:
                await chunk_repo.create(db, obj_in=dc)
                
        document.status = "Indexed"
        await db.commit()
        
    except Exception as e:
        logger.error(f"Error processing document {document_id}: {str(e)}")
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
    background_tasks: BackgroundTasks
):
    # Ensure upload directory exists
    upload_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../uploads")
    os.makedirs(upload_dir, exist_ok=True)
    
    file_path = os.path.join(upload_dir, f"{uuid.uuid4()}_{file.filename}")
    
    # Save file
    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)
        
    file_size = len(content)
    
    # Create DB Record
    document = await document_repo.create(db, obj_in={
        "organization_id": organization_id,
        "project_id": project_id,
        "title": title,
        "document_type": document_type,
        "file_name": file.filename,
        "file_size": file_size,
        "storage_path": file_path,
        "uploaded_by": user_id,
        "status": "Pending"
    })
    
    # Route collection based on type
    collection = "market_research" if "Market" in document_type else "competitor_research"
    
    # Fire background task
    background_tasks.add_task(
        process_document_background,
        db,
        document.id,
        file_path,
        file.filename,
        collection
    )
    
    return document
