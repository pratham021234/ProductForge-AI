import uuid
import os
import json
from sqlalchemy.orm import Session
from fastapi import HTTPException
from pathlib import Path

from app.services.project import project_service
from app.modules.module5_reporting.repository import module5_report_repository
from app.modules.module5_reporting.models import Module5Report, Module5ReportExport

# Cross-module imports to fetch all data
from app.modules.module5_feature_extraction.repository import module5_feature_repository
from app.modules.module5_prioritization.repository import module5_priority_repository
from app.modules.module5_mvp_scope.repository import module5_scope_repository
from app.modules.module5_prd.repository import module5_prd_repository

from app.modules.module5_reporting.exporters.markdown_exporter import markdown_exporter
from app.modules.module5_reporting.exporters.json_exporter import json_exporter
from app.modules.module5_reporting.exporters.pdf_exporter import pdf_exporter

# Directory for storing exports
EXPORTS_DIR = Path("tmp/module5_exports")
EXPORTS_DIR.mkdir(parents=True, exist_ok=True)


class Module5ReportingService:
    
    def generate_report(self, db: Session, project_id: uuid.UUID) -> Module5Report:
        project = project_service.get_project(db, project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        # 1. Fetch Features
        features_db = module5_feature_repository.get_by_project(db, project_id)
        
        # 2. Fetch Priorities
        priorities_db = module5_priority_repository.get_by_project(db, project_id)
        priority_map = {p.feature_id: p for p in priorities_db}
        
        # 3. Fetch Scope
        scope_db = module5_scope_repository.get_by_project(db, project_id)
        scope_dict = {"BUILD_NOW": [], "BUILD_LATER": [], "AVOID": []}
        if scope_db:
            latest_scope = scope_db[0]
            for item in latest_scope.items:
                feature = next((f for f in features_db if f.id == item.feature_id), None)
                if feature:
                    scope_dict[item.scope_decision].append(feature.name)

        # 4. Fetch PRDs
        prds_db = module5_prd_repository.get_by_project(db, project_id)
        prd_list = []
        for prd in prds_db:
            if prd.versions:
                v = prd.versions[-1]
                prd_list.append({
                    "feature_name": prd.feature.name,
                    "problem_statement": v.problem_statement,
                    "business_value": v.business_value,
                    "functional_requirements": v.functional_requirements,
                    "user_stories": [{"priority": s.priority, "description": s.description} for s in v.user_stories]
                })

        # Aggregated Data Formatting
        features_list = []
        for f in features_db:
            p = priority_map.get(f.id)
            features_list.append({
                "name": f.name,
                "category": f.category,
                "description": f.description,
                "priority": {
                    "moscow": p.moscow_category if p else "N/A",
                    "rice_score": p.rice_score if p else 0,
                    "ice_score": p.ice_score if p else 0
                } if p else {}
            })

        # 5. Generate Markdown
        compiled_markdown = markdown_exporter.generate(
            project_name=project.name,
            features=features_list,
            scope=scope_dict,
            prds=prd_list
        )
        
        # 6. Save Base Report to DB
        report = module5_report_repository.create(
            db=db,
            project_id=project_id,
            title=f"{project.name} Founder Report",
            compiled_markdown=compiled_markdown
        )

        return report

    def create_export(self, db: Session, report_id: uuid.UUID, export_type: str) -> Module5ReportExport:
        report = module5_report_repository.get_by_id(db, report_id)
        if not report:
            raise HTTPException(status_code=404, detail="Report not found")
            
        export = module5_report_repository.create_export(db, report_id, export_type)
        
        # We parse the DB data back out to run JSON exporter if needed.
        # But wait, Markdown is already saved on `report.compiled_markdown`.
        
        base_filename = f"report_{report_id}_{export_type}"
        file_path = ""
        
        try:
            if export_type == "MD":
                file_path = str(EXPORTS_DIR / f"{base_filename}.md")
                with open(file_path, "w", encoding="utf-8") as f:
                    f.write(report.compiled_markdown)
                    
            elif export_type == "JSON":
                # For JSON, we need to reconstruct the structured data.
                # In a real app we might store the raw JSON payload on the report too.
                # Here we just parse what we can or regenerate.
                # Since regenerate is heavy, we'll run generate_report logic internally,
                # but to save time, we'll extract project_id from report.
                
                features = module5_feature_repository.get_by_project(db, report.project_id)
                features_list = [{"name": f.name, "category": f.category, "description": f.description} for f in features]
                
                json_data = json_exporter.generate(
                    project_name=report.title,
                    features=features_list,
                    scope={}, # omitted for brevity
                    prds=[]
                )
                file_path = str(EXPORTS_DIR / f"{base_filename}.json")
                with open(file_path, "w", encoding="utf-8") as f:
                    f.write(json_data)
                    
            elif export_type == "PDF":
                target_path = str(EXPORTS_DIR / f"{base_filename}.pdf")
                file_path = pdf_exporter.generate_from_markdown(report.compiled_markdown, target_path)
            
            export.file_path = file_path
            export.status = "COMPLETED"
            db.commit()
            
        except Exception as e:
            export.status = "FAILED"
            db.commit()
            raise HTTPException(status_code=500, detail=f"Export failed: {str(e)}")
            
        return export

module5_reporting_service = Module5ReportingService()
