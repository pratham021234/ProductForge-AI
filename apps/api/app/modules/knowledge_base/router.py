from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from uuid import UUID

from app.db.session import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.repositories.project import project_repo
from app.modules.knowledge_base.repository import document_repo, conversation_repo, message_repo
from app.modules.knowledge_base.schemas import (
    KnowledgeDocumentResponse, 
    SearchResponse,
    ChatRequest,
    ChatResponse,
    AIConversationResponse
)
from app.modules.knowledge_base.service import upload_document
from app.modules.knowledge_base.retrieval import search_knowledge_base, generate_rag_answer

router = APIRouter(prefix="/knowledge", tags=["Knowledge Base"])

@router.post("/upload", response_model=KnowledgeDocumentResponse)
async def upload_knowledge_document(
    background_tasks: BackgroundTasks,
    project_id: UUID = Form(...),
    title: str = Form(...),
    document_type: str = Form(...),
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = await project_repo.get(db, id=project_id)
    if not project or project.organization_id != current_user.current_organization_id:
        raise HTTPException(status_code=404, detail="Project not found")

    allowed_types = [".pdf", ".docx", ".txt", ".md"]
    if not any(file.filename.lower().endswith(ext) for ext in allowed_types):
        raise HTTPException(status_code=400, detail="Unsupported file format")

    doc = await upload_document(
        db, project.id, project.organization_id, current_user.id,
        file, title, document_type, background_tasks
    )
    return doc

@router.get("/projects/{project_id}/documents", response_model=List[KnowledgeDocumentResponse])
async def get_project_documents(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = await project_repo.get(db, id=project_id)
    if not project or project.organization_id != current_user.current_organization_id:
        raise HTTPException(status_code=404, detail="Project not found")
        
    return await document_repo.get_by_project(db, project_id)

@router.get("/search", response_model=SearchResponse)
async def semantic_search(
    project_id: UUID,
    query: str,
    limit: int = 5,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = await project_repo.get(db, id=project_id)
    if not project or project.organization_id != current_user.current_organization_id:
        raise HTTPException(status_code=404, detail="Project not found")
        
    results = search_knowledge_base(query, project.id, project.organization_id, limit=limit)
    return SearchResponse(query=query, results=results)

@router.post("/chat", response_model=ChatResponse)
async def chat_with_knowledge(
    request: ChatRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = await project_repo.get(db, id=request.project_id)
    if not project or project.organization_id != current_user.current_organization_id:
        raise HTTPException(status_code=404, detail="Project not found")

    # 1. Retrieve context
    context_chunks = search_knowledge_base(request.question, project.id, project.organization_id, limit=6)
    
    # 2. Generate RAG answer
    rag_result = generate_rag_answer(request.question, context_chunks)
    answer_text = rag_result["answer"]
    citations = rag_result["citations"]

    # 3. Persist conversation
    if request.conversation_id:
        conv = await conversation_repo.get(db, id=request.conversation_id)
    else:
        conv = await conversation_repo.create(db, obj_in={
            "project_id": project.id,
            "user_id": current_user.id,
            "title": request.question[:50] + "..."
        })
        
    # Save user message
    await message_repo.create(db, obj_in={
        "conversation_id": conv.id,
        "role": "user",
        "content": request.question
    })
    
    # Save assistant message
    await message_repo.create(db, obj_in={
        "conversation_id": conv.id,
        "role": "assistant",
        "content": answer_text,
        "citations": citations
    })
    
    return ChatResponse(
        answer=answer_text,
        citations=citations,
        conversation_id=conv.id
    )

@router.get("/projects/{project_id}/conversations", response_model=List[AIConversationResponse])
async def get_conversations(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return await conversation_repo.get_by_project(db, project_id, current_user.id)
