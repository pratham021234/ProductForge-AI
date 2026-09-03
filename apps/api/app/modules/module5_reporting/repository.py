import uuid
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import select, delete

from app.modules.module5_reporting.models import Module5Report, Module5ReportExport

class Module5ReportRepository:
    def get_by_project(self, db: Session, project_id: uuid.UUID) -> List[Module5Report]:
        stmt = select(Module5Report).where(Module5Report.project_id == project_id).order_by(Module5Report.created_at.desc())
        return list(db.execute(stmt).scalars().unique().all())

    def get_by_id(self, db: Session, report_id: uuid.UUID) -> Optional[Module5Report]:
        stmt = select(Module5Report).where(Module5Report.id == report_id)
        return db.execute(stmt).scalars().first()

    def create(self, db: Session, project_id: uuid.UUID, title: str, compiled_markdown: str) -> Module5Report:
        report = Module5Report(
            project_id=project_id,
            title=title,
            compiled_markdown=compiled_markdown
        )
        db.add(report)
        db.commit()
        db.refresh(report)
        return report

    def create_export(self, db: Session, report_id: uuid.UUID, export_type: str, status: str = "PENDING") -> Module5ReportExport:
        export = Module5ReportExport(
            report_id=report_id,
            export_type=export_type,
            status=status
        )
        db.add(export)
        db.commit()
        db.refresh(export)
        return export

    def delete(self, db: Session, report_id: uuid.UUID) -> None:
        stmt = delete(Module5Report).where(Module5Report.id == report_id)
        db.execute(stmt)
        db.commit()

module5_report_repository = Module5ReportRepository()
