import uuid
from typing import Optional, List, Dict, Any
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.models.report import Report, ReportVersion
from app.models.report_executive_analysis import ReportExecutiveAnalysis

class ReportVersionService:
    @staticmethod
    async def create_version(
        db: AsyncSession, 
        report: Report, 
        version_label: str, 
        change_summary: str,
        user_id: Optional[uuid.UUID] = None
    ) -> ReportVersion:
        """Create a new immutable snapshot of the current report state."""
        
        # Get the next version number
        stmt = select(ReportVersion.version_number).where(ReportVersion.report_id == report.id).order_by(desc(ReportVersion.version_number)).limit(1)
        result = await db.execute(stmt)
        last_version = result.scalar()
        next_version = (last_version or 0) + 1
        
        # Snapshot the data without triggering lazy-load error
        exec_analysis = None
        analysis_stmt = select(ReportExecutiveAnalysis).where(ReportExecutiveAnalysis.report_id == report.id)
        analysis_res = await db.execute(analysis_stmt)
        active_analysis = analysis_res.scalars().first()

        if active_analysis:
            exec_analysis = {
                "decision": active_analysis.decision,
                "overall_score": active_analysis.overall_score,
                "executive_summary": active_analysis.executive_summary,
                "score_breakdown": active_analysis.score_breakdown,
                "opportunities": active_analysis.opportunities,
                "risks": active_analysis.risks,
                "strategic_recommendations": active_analysis.strategic_recommendations,
                "product_positioning": active_analysis.product_positioning,
                "why_product_could_win": active_analysis.why_product_could_win,
                "why_product_could_fail": active_analysis.why_product_could_fail,
                "recommended_next_steps": active_analysis.recommended_next_steps,
            }

        version = ReportVersion(
            report_id=report.id,
            version_number=next_version,
            version_label=version_label,
            sections=report.sections.copy() if report.sections else {},
            executive_analysis=exec_analysis,
            status=report.status,
            change_summary=change_summary,
            created_by=user_id or report.updated_by
        )
        
        db.add(version)
        await db.commit()
        await db.refresh(version)
        
        # Update the report's active version reference
        report.current_version = next_version
        report.current_version_id = version.id
        await db.commit()
        
        return version

    @staticmethod
    async def list_versions(db: AsyncSession, report_id: uuid.UUID) -> List[ReportVersion]:
        stmt = select(ReportVersion).where(ReportVersion.report_id == report_id).order_by(desc(ReportVersion.version_number))
        result = await db.execute(stmt)
        return list(result.scalars().all())

    @staticmethod
    async def get_version(db: AsyncSession, version_id: uuid.UUID) -> ReportVersion:
        stmt = select(ReportVersion).where(ReportVersion.id == version_id)
        result = await db.execute(stmt)
        version = result.scalars().first()
        if not version:
            raise HTTPException(status_code=404, detail="Version not found")
        return version

    @staticmethod
    async def restore_version(db: AsyncSession, report: Report, version_id: uuid.UUID, user_id: uuid.UUID) -> ReportVersion:
        """Restore a historical version by copying its state to the active report and creating a new version."""
        version_to_restore = await ReportVersionService.get_version(db, version_id)
        
        if version_to_restore.report_id != report.id:
            raise HTTPException(status_code=400, detail="Version does not belong to this report")
            
        # Update the active report with the historical data
        report.sections = version_to_restore.sections.copy() if version_to_restore.sections else {}
        report.status = version_to_restore.status
        report.updated_by = user_id
        
        await db.commit()
        
        # Snapshot the restoration as a new version
        return await ReportVersionService.create_version(
            db=db,
            report=report,
            version_label=f"Restored Version {version_to_restore.version_number}",
            change_summary=f"Restored from historical version {version_to_restore.version_number}",
            user_id=user_id
        )

    @staticmethod
    def compare_versions(v1: ReportVersion, v2: ReportVersion) -> Dict[str, Any]:
        """Simple structural diff between two versions."""
        diff = {}
        all_keys = set(v1.sections.keys()) | set(v2.sections.keys())
        
        for key in all_keys:
            s1 = v1.sections.get(key)
            s2 = v2.sections.get(key)
            
            if s1 is None and s2 is not None:
                diff[key] = {"status": "added", "data": s2}
            elif s1 is not None and s2 is None:
                diff[key] = {"status": "removed", "data": None}
            elif s1 != s2:
                diff[key] = {"status": "modified", "v1": s1, "v2": s2}
            else:
                diff[key] = {"status": "unchanged"}
                
        return diff
