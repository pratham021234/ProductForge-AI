import uuid
from typing import List, Optional
from sqlalchemy.orm import Session, selectinload
from sqlalchemy import select, delete

from app.modules.prd.models import PRDDocument, PRDSection, PRDExport

class PRDRepository:
    def get_by_project(self, db: Session, project_id: uuid.UUID) -> Optional[PRDDocument]:
        stmt = select(PRDDocument).options(
            selectinload(PRDDocument.sections),
            selectinload(PRDDocument.exports)
        ).where(PRDDocument.project_id == project_id)
        return db.execute(stmt).scalars().first()

    def get(self, db: Session, id: uuid.UUID) -> Optional[PRDDocument]:
        stmt = select(PRDDocument).options(
            selectinload(PRDDocument.sections),
            selectinload(PRDDocument.exports)
        ).where(PRDDocument.id == id)
        return db.execute(stmt).scalars().first()

    def create(self, db: Session, project_id: uuid.UUID, title: str, version: str, generated_by: str) -> PRDDocument:
        db_obj = PRDDocument(
            project_id=project_id, 
            title=title, 
            version=version, 
            generated_by=generated_by
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(self, db: Session, db_obj: PRDDocument, **kwargs) -> PRDDocument:
        for key, value in kwargs.items():
            setattr(db_obj, key, value)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def delete(self, db: Session, id: uuid.UUID) -> None:
        stmt = delete(PRDDocument).where(PRDDocument.id == id)
        db.execute(stmt)
        db.commit()

class PRDSectionRepository:
    def create(self, db: Session, prd_id: uuid.UUID, section_name: str, section_order: int, content: dict) -> PRDSection:
        db_obj = PRDSection(
            prd_id=prd_id,
            section_name=section_name,
            section_order=section_order,
            content=content
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

class PRDExportRepository:
    def create(self, db: Session, prd_id: uuid.UUID, export_type: str, file_path: str, generated_at: str) -> PRDExport:
        db_obj = PRDExport(
            prd_id=prd_id,
            export_type=export_type,
            file_path=file_path,
            generated_at=generated_at
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

prd_repository = PRDRepository()
prd_section_repository = PRDSectionRepository()
prd_export_repository = PRDExportRepository()
