from typing import List, Optional
from uuid import UUID
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.base import CRUDBase
from app.modules.knowledge_base.models import KnowledgeDocument, DocumentChunk, AIConversation, AIMessage

class CRUDKnowledgeDocument(CRUDBase[KnowledgeDocument]):
    async def get_by_project(self, db: AsyncSession, project_id: UUID) -> List[KnowledgeDocument]:
        result = await db.execute(
            select(KnowledgeDocument).filter(KnowledgeDocument.project_id == project_id).order_by(KnowledgeDocument.created_at.desc())
        )
        return list(result.scalars().all())

class CRUDDocumentChunk(CRUDBase[DocumentChunk]):
    pass

class CRUDAIConversation(CRUDBase[AIConversation]):
    async def get_by_project(self, db: AsyncSession, project_id: UUID, user_id: UUID) -> List[AIConversation]:
        result = await db.execute(
            select(AIConversation)
            .filter(AIConversation.project_id == project_id, AIConversation.user_id == user_id)
            .order_by(AIConversation.created_at.desc())
        )
        return list(result.scalars().all())
        
    async def get_with_messages(self, db: AsyncSession, conversation_id: UUID) -> Optional[AIConversation]:
        result = await db.execute(
            select(AIConversation)
            .options(selectinload(AIConversation.messages))
            .filter(AIConversation.id == conversation_id)
        )
        return result.scalars().first()

class CRUDAIMessage(CRUDBase[AIMessage]):
    pass

document_repo = CRUDKnowledgeDocument(KnowledgeDocument)
chunk_repo = CRUDDocumentChunk(DocumentChunk)
conversation_repo = CRUDAIConversation(AIConversation)
message_repo = CRUDAIMessage(AIMessage)
