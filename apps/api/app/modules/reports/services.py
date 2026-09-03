import uuid
from typing import Optional, List
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime

from app.models.report import Report
from app.models.project import Project
from app.modules.reports.schemas import ReportCreate, ReportUpdate, ReportStatus, ReportStatusUpdate

class ReportService:
    @staticmethod
    async def create_report(db: AsyncSession, project_id: uuid.UUID, user_id: uuid.UUID, data: ReportCreate) -> Report:
        # Verify project exists
        stmt = select(Project).where(Project.id == project_id)
        result = await db.execute(stmt)
        project = result.scalars().first()
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        report = Report(
            project_id=project_id,
            name=data.name,
            title=data.title,
            description=data.description,
            status=ReportStatus.DRAFT.value,
            current_version=1,
            metadata_={},
            created_by=user_id,
            updated_by=user_id
        )
        db.add(report)
        await db.commit()
        await db.refresh(report)
        return report

    @staticmethod
    async def get_report(db: AsyncSession, project_id: uuid.UUID, report_id: uuid.UUID) -> Report:
        stmt = select(Report).where(Report.id == report_id, Report.project_id == project_id)
        result = await db.execute(stmt)
        report = result.scalars().first()
        if not report:
            raise HTTPException(status_code=404, detail="Report not found")
        return report

    @staticmethod
    async def list_reports(db: AsyncSession, project_id: uuid.UUID, page: int = 1, size: int = 50) -> dict:
        # Verify project exists first? Assuming caller verified ownership
        stmt = select(Report).where(Report.project_id == project_id).order_by(Report.created_at.desc())
        
        # Paginate
        result = await db.execute(stmt.offset((page - 1) * size).limit(size))
        items = result.scalars().all()
        
        # Count
        count_stmt = select(Report).where(Report.project_id == project_id)
        count_result = await db.execute(count_stmt)
        total = len(count_result.scalars().all())
        
        return {
            "items": items,
            "total": total,
            "page": page,
            "size": size
        }

    @staticmethod
    async def update_report(db: AsyncSession, project_id: uuid.UUID, report_id: uuid.UUID, data: ReportUpdate, user_id: uuid.UUID) -> Report:
        report = await ReportService.get_report(db, project_id, report_id)
        
        if data.name is not None:
            report.name = data.name
        if data.title is not None:
            report.title = data.title
        if data.description is not None:
            report.description = data.description
        if data.metadata_ is not None:
            report.metadata_ = data.metadata_
            
        report.updated_by = user_id
        await db.commit()
        await db.refresh(report)
        return report

    @staticmethod
    async def update_status(db: AsyncSession, project_id: uuid.UUID, report_id: uuid.UUID, data: ReportStatusUpdate, user_id: uuid.UUID) -> Report:
        report = await ReportService.get_report(db, project_id, report_id)
        
        # Validation rules
        valid_transitions = {
            ReportStatus.DRAFT.value: [ReportStatus.AGGREGATING.value, ReportStatus.GENERATING.value],
            ReportStatus.GENERATING.value: [ReportStatus.COMPLETED.value, ReportStatus.PARTIAL.value, ReportStatus.FAILED.value],
            ReportStatus.AGGREGATING.value: [ReportStatus.COMPLETED.value, ReportStatus.PARTIAL.value, ReportStatus.FAILED.value],
            ReportStatus.FAILED.value: [ReportStatus.AGGREGATING.value, ReportStatus.GENERATING.value],
            ReportStatus.PARTIAL.value: [ReportStatus.AGGREGATING.value, ReportStatus.GENERATING.value],
            ReportStatus.COMPLETED.value: [ReportStatus.AGGREGATING.value, ReportStatus.GENERATING.value]
        }
        
        if data.status.value not in valid_transitions.get(report.status, []):
            raise HTTPException(
                status_code=400, 
                detail=f"Invalid status transition from {report.status} to {data.status.value}"
            )
            
        report.status = data.status.value
        report.updated_by = user_id
        await db.commit()
        await db.refresh(report)
        return report

    @staticmethod
    async def delete_report(db: AsyncSession, project_id: uuid.UUID, report_id: uuid.UUID) -> bool:
        report = await ReportService.get_report(db, project_id, report_id)
        # Using hard delete as we did not define a deleted_at in the Report model prompt recommendation
        # If soft delete is needed, we'd set deleted_at. We will hard delete cascadingly.
        await db.delete(report)
        await db.commit()
        return True
