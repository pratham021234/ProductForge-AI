import uuid
import logging
from typing import List, Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException
from pydantic import BaseModel

from app.modules.module5_prd.schemas import Module5FeaturePRDResponse
from app.modules.module5_prd.repository import module5_prd_repository
from app.modules.module5_prd.agent import module5_prd_agent
from app.services.project import project_service
from app.modules.module5_mvp_scope.repository import module5_mvp_scope_repository

logger = logging.getLogger(__name__)

class GeneratePRDRequest(BaseModel):
    feature_name: str
    feature_id: Optional[uuid.UUID] = None

class Module5PRDService:
    def get_all_prds(self, db: Session, project_id: uuid.UUID) -> List[Module5FeaturePRDResponse]:
        prds = module5_prd_repository.get_by_project(db, project_id)
        return [Module5FeaturePRDResponse.model_validate(p) for p in prds]

    def get_prd(self, db: Session, prd_id: uuid.UUID) -> Module5FeaturePRDResponse:
        prd = module5_prd_repository.get_by_id(db, prd_id)
        if not prd:
            raise HTTPException(status_code=404, detail="PRD not found")
        return Module5FeaturePRDResponse.model_validate(prd)

    async def generate_prd(self, db: Session, project_id: uuid.UUID, request: GeneratePRDRequest) -> Module5FeaturePRDResponse:
        project = project_service.get_project(db, project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        # Basic context mocking based on project
        context_data = {
            "project_name": project.name,
            "project_description": project.description
        }

        try:
            # 1. Call Agent
            ai_output = await module5_prd_agent.generate_prd(context_data, request.feature_name)
            
            # 2. Save
            prd = module5_prd_repository.create_prd_from_agent(
                db=db, 
                project_id=project_id, 
                feature_id=request.feature_id, 
                feature_name=request.feature_name, 
                agent_output=ai_output
            )
            return Module5FeaturePRDResponse.model_validate(prd)
        except Exception as e:
            logger.error(f"Failed to generate PRD: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    async def regenerate_prd(self, db: Session, prd_id: uuid.UUID) -> Module5FeaturePRDResponse:
        prd = module5_prd_repository.get_by_id(db, prd_id)
        if not prd:
            raise HTTPException(status_code=404, detail="PRD not found")
            
        project = project_service.get_project(db, prd.project_id)

        context_data = {
            "project_name": project.name,
            "project_description": project.description
        }
        
        # Build string of existing PRD to pass to agent
        existing = f"Purpose: {prd.purpose}\nProblem: {prd.problem_statement}\nValue: {prd.business_value}"

        try:
            # We are generating a completely new one and deleting old one for simplicity in this MVP 
            # (In a true versioned system we would update and append a version record)
            ai_output = await module5_prd_agent.generate_prd(context_data, prd.feature_name, existing_prd=existing)
            
            # Delete old
            module5_prd_repository.delete(db, prd_id)
            
            # Create new
            new_prd = module5_prd_repository.create_prd_from_agent(
                db=db, 
                project_id=prd.project_id, 
                feature_id=prd.feature_id, 
                feature_name=prd.feature_name, 
                agent_output=ai_output
            )
            return Module5FeaturePRDResponse.model_validate(new_prd)
        except Exception as e:
            logger.error(f"Failed to regenerate PRD: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    def delete_prd(self, db: Session, prd_id: uuid.UUID) -> dict:
        prd = module5_prd_repository.get_by_id(db, prd_id)
        if not prd:
            raise HTTPException(status_code=404, detail="PRD not found")
        module5_prd_repository.delete(db, prd_id)
        return {"status": "success"}

module5_prd_service = Module5PRDService()
