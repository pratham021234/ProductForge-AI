import uuid
from typing import Dict, Any, List
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime

from app.models.report import Report
from app.modules.reports.schemas import ReportStatus
from app.modules.reports.services import ReportService
from app.modules.reports.version_service import ReportVersionService
from app.modules.reports.normalizers.normalizers import (
    ValidationNormalizer,
    CompetitorNormalizer,
    CustomerResearchNormalizer,
    MVPNormalizer,
    RoadmapNormalizer,
    ArchitectureNormalizer,
    CostNormalizer,
    PredictionNormalizer
)
from app.modules.reports.section_schemas import ExecutiveSummarySection

import logging
logger = logging.getLogger(__name__)

class ReportAggregationService:
    @staticmethod
    async def aggregate_report(db: AsyncSession, project_id: uuid.UUID, report_id: uuid.UUID, user_id: uuid.UUID) -> Report:
        # Get the report and verify ownership/existence
        report = await ReportService.get_report(db, project_id, report_id)
        
        # Avoid concurrent aggregation on the same report
        if report.status == ReportStatus.AGGREGATING.value:
            raise HTTPException(status_code=400, detail="Report is already aggregating.")
            
        logger.info(f"Starting aggregation for report {report_id} on project {project_id}")
        
        report.status = ReportStatus.AGGREGATING.value
        report.updated_by = user_id
        await db.commit()
        await db.refresh(report)

        try:
            str_project_id = str(project_id)
            
            # 1. Fetch and Normalize all sections
            v_norm = await ValidationNormalizer(db, str_project_id).normalize()
            c_norm = await CompetitorNormalizer(db, str_project_id).normalize()
            cr_norm = await CustomerResearchNormalizer(db, str_project_id).normalize()
            mvp_norm = await MVPNormalizer(db, str_project_id).normalize()
            rm_norm = await RoadmapNormalizer(db, str_project_id).normalize()
            arch_norm = await ArchitectureNormalizer(db, str_project_id).normalize()
            cost_norm = await CostNormalizer(db, str_project_id).normalize()
            pred_norm = await PredictionNormalizer(db, str_project_id).normalize()
            
            exec_summary = ExecutiveSummarySection(
                status="pending",
                source_module="module_9",
                reason="Phase 3 will generate this."
            )

            # 2. Build canonical snapshot
            sections = {
                "executive_summary": exec_summary.model_dump(),
                "idea_validation": v_norm.model_dump(),
                "competitor_intelligence": c_norm.model_dump(),
                "customer_research": cr_norm.model_dump(),
                "mvp_strategy": mvp_norm.model_dump(),
                "product_roadmap": rm_norm.model_dump(),
                "technical_architecture": arch_norm.model_dump(),
                "cost_estimation": cost_norm.model_dump(),
                "startup_prediction": pred_norm.model_dump()
            }
            
            # Derive market analysis from idea validation
            sections["market_analysis"] = {
                "status": v_norm.status,
                "source_module": "derived",
                "market_score": getattr(v_norm, "validation_score", None),
                "opportunity_score": None, # Could map from validation report if expanded
                "pain_score": None,
                "demand_indicators": v_norm.demand_indicators
            }

            # 3. Calculate completion
            modules_available = 0
            total_modules = 8
            
            if v_norm.status == "available": modules_available += 1
            if c_norm.status == "available": modules_available += 1
            if cr_norm.status == "available": modules_available += 1
            if mvp_norm.status == "available": modules_available += 1
            if rm_norm.status == "available": modules_available += 1
            if arch_norm.status == "available": modules_available += 1
            if cost_norm.status == "available": modules_available += 1
            if pred_norm.status == "available": modules_available += 1

            completion_percentage = int((modules_available / total_modules) * 100)

            # 4. Save
            report.sections = sections
            report.completion_percentage = completion_percentage
            
            if completion_percentage == 100:
                report.status = ReportStatus.COMPLETED.value
            else:
                report.status = ReportStatus.PARTIAL.value

            report.metadata_ = {
                "generated_at": datetime.utcnow().isoformat(),
                "modules_available": modules_available,
                "total_modules": total_modules
            }
            
            await db.commit()
            await db.refresh(report)
            
            # Create a new version snapshot
            await ReportVersionService.create_version(
                db=db,
                report=report,
                version_label="AI Regeneration (All Modules)",
                change_summary=f"Aggregated {modules_available}/{total_modules} modules.",
                user_id=user_id
            )
            
            logger.info(f"Completed aggregation for report {report_id} - Score: {completion_percentage}%")
            return report

        except Exception as e:
            logger.error(f"Aggregation failed for report {report_id}: {str(e)}")
            report.status = ReportStatus.FAILED.value
            await db.commit()
            raise HTTPException(status_code=500, detail=f"Aggregation failed: {str(e)}")

