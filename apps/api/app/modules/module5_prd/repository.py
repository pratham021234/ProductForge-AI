import uuid
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import select, delete

from app.modules.module5_prd.models import (
    Module5FeaturePRD, 
    Module5PRDUserStory, 
    Module5PRDAcceptanceCriteria,
    Module5PRDVersion
)
from app.modules.module5_prd.schemas import AgentPRDOutput

class Module5PRDRepository:
    def get_by_project(self, db: Session, project_id: uuid.UUID) -> List[Module5FeaturePRD]:
        stmt = select(Module5FeaturePRD).where(Module5FeaturePRD.project_id == project_id).order_by(Module5FeaturePRD.created_at.desc())
        return list(db.execute(stmt).scalars().all())
        
    def get_by_id(self, db: Session, prd_id: uuid.UUID) -> Optional[Module5FeaturePRD]:
        stmt = select(Module5FeaturePRD).where(Module5FeaturePRD.id == prd_id)
        return db.execute(stmt).scalars().first()

    def create_prd_from_agent(self, db: Session, project_id: uuid.UUID, feature_id: Optional[uuid.UUID], feature_name: str, agent_output: AgentPRDOutput) -> Module5FeaturePRD:
        # Create Main PRD
        prd = Module5FeaturePRD(
            project_id=project_id,
            feature_id=feature_id,
            title=f"PRD: {feature_name}",
            feature_name=feature_name,
            purpose=agent_output.purpose,
            problem_statement=agent_output.problem_statement,
            business_value=agent_output.business_value,
            functional_requirements=agent_output.functional_requirements,
            non_functional_requirements=agent_output.non_functional_requirements,
            success_metrics=agent_output.success_metrics,
            dependencies=agent_output.dependencies,
            risks=agent_output.risks,
            future_enhancements=agent_output.future_enhancements,
            generation_version=1
        )
        db.add(prd)
        db.flush() # get ID

        # Stories
        for story in agent_output.user_stories:
            db.add(Module5PRDUserStory(
                prd_id=prd.id,
                title=story.title,
                description=story.description,
                priority=story.priority
            ))
            
        # Acceptance Criteria
        for crit in agent_output.acceptance_criteria:
            db.add(Module5PRDAcceptanceCriteria(
                prd_id=prd.id,
                criterion=crit
            ))
            
        # Version
        db.add(Module5PRDVersion(
            prd_id=prd.id,
            version_number=1,
            change_summary="Initial AI Generation"
        ))

        db.commit()
        db.refresh(prd)
        return prd

    def delete(self, db: Session, prd_id: uuid.UUID) -> None:
        stmt = delete(Module5FeaturePRD).where(Module5FeaturePRD.id == prd_id)
        db.execute(stmt)
        db.commit()

module5_prd_repository = Module5PRDRepository()
