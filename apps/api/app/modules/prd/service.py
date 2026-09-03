import uuid
import logging
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from fastapi import HTTPException
from datetime import datetime

from app.modules.prd.schemas import PRDDocumentResponse
from app.modules.prd.repository import prd_repository, prd_section_repository
from app.modules.prd.agent import prd_agent

from app.services.project import project_service
from app.modules.mvp_scope.repository import mvp_scope_repository
from app.modules.release_planning.repository import release_plan_repository

logger = logging.getLogger(__name__)

class PRDService:
    def get_prd_by_project(self, db: Session, project_id: uuid.UUID) -> PRDDocumentResponse:
        prd = prd_repository.get_by_project(db, project_id)
        if not prd:
            raise HTTPException(status_code=404, detail="PRD not found for this project.")
        
        # Sort sections before returning
        resp = PRDDocumentResponse.model_validate(prd)
        resp.sections.sort(key=lambda s: s.section_order)
        return resp

    def get_prd(self, db: Session, id: uuid.UUID) -> PRDDocumentResponse:
        prd = prd_repository.get(db, id)
        if not prd:
            raise HTTPException(status_code=404, detail="PRD not found.")
        resp = PRDDocumentResponse.model_validate(prd)
        resp.sections.sort(key=lambda s: s.section_order)
        return resp

    def _generate_markdown(self, title: str, sections: list) -> str:
        md = f"# {title}\n\n"
        # Sort by section_order
        sections_sorted = sorted(sections, key=lambda x: x.section_order)
        
        for section in sections_sorted:
            md += f"## {section.section_order}. {section.section_name}\n\n"
            content_dict = section.content
            for heading, content_lines in content_dict.items():
                if heading and heading != "content":
                    md += f"### {heading}\n"
                for line in content_lines:
                    md += f"- {line}\n"
                md += "\n"
            md += "---\n\n"
            
        return md

    async def generate_prd(self, db: Session, project_id: uuid.UUID, generated_by: str) -> PRDDocumentResponse:
        # Check if exists
        existing = prd_repository.get_by_project(db, project_id)
        if existing:
            prd_repository.delete(db, existing.id)

        project = project_service.get_project(db, project_id)
        
        # Gather basic intelligence context
        context_data = {
            "project_name": project.name,
            "project_description": project.description,
            "has_mvp_scope": False,
            "has_release_plan": False,
        }
        
        # Ideally, we would fetch Idea Validation, Competitors, Personas etc. here.
        # For brevity in this exercise, we'll confirm MVP Scope and Releases exist to feed context.
        scope = mvp_scope_repository.get_by_project(db, project_id)
        if scope:
            context_data["has_mvp_scope"] = True
            
        release_plan = release_plan_repository.get_by_project(db, project_id)
        if release_plan:
            context_data["has_release_plan"] = True

        # Call Agent
        try:
            ai_output = await prd_agent.generate_prd(context_data)
            
            # Create Doc
            prd_doc = prd_repository.create(
                db, 
                project_id=project_id,
                title=ai_output.title,
                version="1.0",
                generated_by=generated_by
            )
            
            # Create Sections
            for sec in ai_output.sections:
                prd_section_repository.create(
                    db,
                    prd_id=prd_doc.id,
                    section_name=sec.section_name,
                    section_order=sec.section_order,
                    content=sec.content
                )
                
            # Synthesize Markdown
            md_content = self._generate_markdown(ai_output.title, ai_output.sections)
            now_str = datetime.now().isoformat()
            
            prd_repository.update(
                db, 
                prd_doc, 
                markdown_content=md_content, 
                status="published",
                generated_at=now_str
            )
            
            return self.get_prd(db, prd_doc.id)

        except Exception as e:
            logger.error(f"Error generating PRD: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    async def regenerate_prd(self, db: Session, id: uuid.UUID, generated_by: str) -> PRDDocumentResponse:
        prd = prd_repository.get(db, id)
        if not prd:
            raise HTTPException(status_code=404, detail="PRD not found.")
            
        return await self.generate_prd(db, prd.project_id, generated_by)

    def delete_prd(self, db: Session, id: uuid.UUID) -> None:
        prd_repository.delete(db, id)

prd_service = PRDService()
