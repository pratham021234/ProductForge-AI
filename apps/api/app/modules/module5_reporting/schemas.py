import uuid
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime

class Module5ReportExportResponse(BaseModel):
    id: uuid.UUID
    report_id: uuid.UUID
    export_type: str
    file_path: Optional[str] = None
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class Module5ReportResponse(BaseModel):
    id: uuid.UUID
    project_id: uuid.UUID
    title: str
    report_type: str
    compiled_markdown: str
    exports: List[Module5ReportExportResponse] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
