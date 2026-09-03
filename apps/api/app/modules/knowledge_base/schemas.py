from pydantic import BaseModel, Field
from typing import List, Optional, Any
from uuid import UUID
from datetime import datetime

class KnowledgeDocumentBase(BaseModel):
    title: str = Field(..., max_length=255)
    document_type: str = Field(..., max_length=50)

class KnowledgeDocumentCreate(KnowledgeDocumentBase):
    pass

class KnowledgeDocumentResponse(KnowledgeDocumentBase):
    id: UUID
    organization_id: UUID
    project_id: UUID
    file_name: str
    file_size: int
    status: str
    error_message: Optional[str] = None
    uploaded_by: Optional[UUID] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class SearchResultChunk(BaseModel):
    document_id: UUID
    chunk_id: UUID
    title: str
    document_type: str
    text: str
    score: float
    metadata: Optional[dict] = None

class SearchResponse(BaseModel):
    results: List[SearchResultChunk]
    query: str
    
class Citation(BaseModel):
    document_id: str
    chunk_id: str
    title: str
    relevance_score: float

class AIMessageBase(BaseModel):
    role: str
    content: str
    citations: Optional[List[Citation]] = None

class AIMessageResponse(AIMessageBase):
    id: UUID
    conversation_id: UUID
    created_at: datetime

    class Config:
        from_attributes = True

class AIConversationBase(BaseModel):
    title: str

class AIConversationResponse(AIConversationBase):
    id: UUID
    project_id: UUID
    user_id: UUID
    created_at: datetime
    updated_at: datetime
    messages: List[AIMessageResponse] = []

    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    project_id: UUID
    question: str
    conversation_id: Optional[UUID] = None

class ChatResponse(BaseModel):
    answer: str
    citations: List[Citation]
    conversation_id: UUID
