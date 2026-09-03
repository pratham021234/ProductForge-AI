import uuid
import logging
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.modules.module5_mvp.schemas import Module5MVPPlanResponse, Module5MVPPlanUpdate
from app.modules.module5_mvp.repository import module5_mvp_repository, module5_feature_repository

logger = logging.getLogger(__name__)

class Module5MVPService:
    def get_mvp_plan(self, db: Session, project_id: uuid.UUID) -> Module5MVPPlanResponse:
        plan = module5_mvp_repository.get_by_project(db, project_id)
        if not plan:
            raise HTTPException(status_code=404, detail="Module 5 MVP Plan not found.")
        return Module5MVPPlanResponse.model_validate(plan)

    def generate_mvp_plan(self, db: Session, project_id: uuid.UUID) -> Module5MVPPlanResponse:
        existing = module5_mvp_repository.get_by_project(db, project_id)
        if existing:
            module5_mvp_repository.delete(db, existing.id)

        plan = module5_mvp_repository.create(
            db, 
            project_id=project_id, 
            title="Module 5 MVP Foundation", 
            description="Seeded MVP Plan for foundation building phase."
        )

        # Seed Default Dummy Data as requested in the prompt
        seed_data = {
            "Must Have": [
                {"name": "Authentication", "category": "Security"},
                {"name": "Lead Dashboard", "category": "Analytics"},
                {"name": "CRM", "category": "Core Features"}
            ],
            "Should Have": [
                {"name": "Analytics", "category": "Reporting"}
            ],
            "Could Have": [
                {"name": "Marketplace", "category": "Platform"}
            ]
        }

        for moscow_cat, features in seed_data.items():
            for feat in features:
                module5_feature_repository.create(
                    db,
                    mvp_plan_id=plan.id,
                    name=feat["name"],
                    category=feat["category"],
                    moscow_category=moscow_cat
                )

        return self.get_mvp_plan(db, project_id)

    def update_mvp_plan(self, db: Session, project_id: uuid.UUID, update_data: Module5MVPPlanUpdate) -> Module5MVPPlanResponse:
        plan = module5_mvp_repository.get_by_project(db, project_id)
        if not plan:
            raise HTTPException(status_code=404, detail="Module 5 MVP Plan not found.")
            
        updated = module5_mvp_repository.update(db, plan, **update_data.model_dump(exclude_unset=True))
        return Module5MVPPlanResponse.model_validate(updated)

module5_mvp_service = Module5MVPService()
