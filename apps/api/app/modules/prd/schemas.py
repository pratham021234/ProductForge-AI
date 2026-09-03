import uuid
from typing import List, Optional, Dict, Any
from pydantic import BaseModel
from datetime import datetime

class PRDSectionResponse(BaseModel):
    id: uuid.UUID
    prd_id: uuid.UUID
    section_name: str
    section_order: int
    content: Dict[str, Any]

    class Config:
        from_attributes = True

class PRDExportResponse(BaseModel):
    id: uuid.UUID
    prd_id: uuid.UUID
    export_type: str
    file_path: str
    generated_at: str

    class Config:
        from_attributes = True

class PRDDocumentResponse(BaseModel):
    id: uuid.UUID
    project_id: uuid.UUID
    title: str
    version: str
    generated_by: str
    generated_at: Optional[str] = None
    status: str
    markdown_content: Optional[str] = None
    pdf_url: Optional[str] = None
    docx_url: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    sections: List[PRDSectionResponse] = []
    exports: List[PRDExportResponse] = []

    class Config:
        from_attributes = True

# --- Agent Schemas ---
# The prompt must enforce JSON generation matching this structure exactly.

class AgentPRDSection(BaseModel):
    section_name: str
    section_order: int
    content: Dict[str, Any]

class AgentPRDOutput(BaseModel):
    title: str
    sections: List[AgentPRDSection]
