from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from uuid import UUID

from app.api.dependencies import (
    ProjectAccessContext,
    get_current_active_user,
    get_db,
    require_project_read,
    require_project_write,
)
from app.models.user import User
from app.repositories.membership import membership_repo
from app.repositories.project import project_repo
from app.modules.knowledge_base.repository import document_repo, conversation_repo, message_repo
from app.modules.knowledge_base.schemas import (
    KnowledgeDocumentResponse,
    SearchResponse,
    ChatRequest,
    ChatResponse,
    AIConversationResponse,
)
from app.modules.knowledge_base.service import upload_document
from app.modules.knowledge_base.retrieval import search_knowledge_base, generate_rag_answer

router = APIRouter(prefix="/knowledge", tags=["Knowledge Base"])


async def _verify_project_member(db: AsyncSession, project_id: UUID, user_id: UUID):
    project = await project_repo.get(db, id=project_id)
    if not project or project.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Project not found")
    membership = await membership_repo.get_by_user_and_org(
        db, user_id=user_id, organization_id=project.organization_id
    )
    if not membership:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.post("/upload", response_model=KnowledgeDocumentResponse)
async def upload_knowledge_document(
    background_tasks: BackgroundTasks,
    project_id: UUID = Form(...),
    title: str = Form(...),
    document_type: str = Form(...),
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    project = await _verify_project_member(db, project_id, current_user.id)

    allowed_types = (".pdf", ".docx", ".txt", ".md")
    filename = (file.filename or "").lower()
    if not any(filename.endswith(ext) for ext in allowed_types):
        raise HTTPException(status_code=400, detail="Unsupported file format")

    return await upload_document(
        db,
        project.id,
        project.organization_id,
        current_user.id,
        file,
        title,
        document_type,
        background_tasks,
    )


@router.get("/projects/{project_id}/documents", response_model=List[KnowledgeDocumentResponse])
async def get_project_documents(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    return await document_repo.get_by_project(db, ctx.project.id)


@router.get("/search", response_model=SearchResponse)
async def semantic_search(
    project_id: UUID,
    query: str,
    limit: int = 5,
    ctx: ProjectAccessContext = Depends(require_project_read),
):
    results = search_knowledge_base(query, ctx.project.id, ctx.organization_id, limit=limit)
    return SearchResponse(query=query, results=results)


@router.post("/chat", response_model=ChatResponse)
async def chat_with_knowledge(
    request: ChatRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    project = await _verify_project_member(db, request.project_id, current_user.id)

    context_chunks = search_knowledge_base(request.question, project.id, project.organization_id, limit=6)
    rag_result = generate_rag_answer(request.question, context_chunks)
    answer_text = rag_result["answer"]
    citations = rag_result["citations"]

    if request.conversation_id:
        conv = await conversation_repo.get(db, id=request.conversation_id)
        if not conv or conv.project_id != project.id or conv.user_id != current_user.id:
            raise HTTPException(status_code=404, detail="Conversation not found")
    else:
        conv = await conversation_repo.create(
            db,
            obj_in={
                "project_id": project.id,
                "user_id": current_user.id,
                "title": request.question[:50] + "...",
            },
        )

    await message_repo.create(
        db,
        obj_in={
            "conversation_id": conv.id,
            "role": "user",
            "content": request.question,
        },
    )

    await message_repo.create(
        db,
        obj_in={
            "conversation_id": conv.id,
            "role": "assistant",
            "content": answer_text,
            "citations": citations,
        },
    )

    return ChatResponse(
        answer=answer_text,
        citations=citations,
        conversation_id=conv.id,
    )


@router.get("/projects/{project_id}/conversations", response_model=List[AIConversationResponse])
async def get_conversations(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    return await conversation_repo.get_by_project(db, ctx.project.id, ctx.user.id)
