import uuid
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import select, delete

from app.modules.module5_mvp_scope.models import Module5MVPScope, Module5MVPScopeItem
from app.modules.module5_mvp_scope.schemas import AgentScopeOutput

class Module5MVPScopeRepository:
    def get_latest_by_project(self, db: Session, project_id: uuid.UUID) -> Optional[Module5MVPScope]:
        stmt = select(Module5MVPScope).where(Module5MVPScope.project_id == project_id).order_by(Module5MVPScope.created_at.desc())
        return db.execute(stmt).scalars().first()

    def clear_project_scopes(self, db: Session, project_id: uuid.UUID) -> None:
        stmt = delete(Module5MVPScope).where(Module5MVPScope.project_id == project_id)
        db.execute(stmt)
        db.commit()

    def create_scope_from_agent(self, db: Session, project_id: uuid.UUID, agent_output: AgentScopeOutput) -> Module5MVPScope:
        # 1. Create main scope
        scope = Module5MVPScope(
            project_id=project_id,
            summary=agent_output.summary
        )
        db.add(scope)
        db.flush() # get ID

        # 2. Add build now
        for item in agent_output.build_now:
            db.add(Module5MVPScopeItem(
                mvp_scope_id=scope.id,
                feature_name=item.feature,
                category="BUILD_NOW",
                reasoning=item.reason,
                priority_score=item.score
            ))

        # 3. Add build later
        for item in agent_output.build_later:
            db.add(Module5MVPScopeItem(
                mvp_scope_id=scope.id,
                feature_name=item.feature,
                category="BUILD_LATER",
                reasoning=item.reason,
                priority_score=item.score
            ))

        # 4. Add avoid
        for item in agent_output.avoid:
            db.add(Module5MVPScopeItem(
                mvp_scope_id=scope.id,
                feature_name=item.feature,
                category="AVOID",
                reasoning=item.reason,
                priority_score=item.score
            ))

        db.commit()
        db.refresh(scope)
        return scope

module5_mvp_scope_repository = Module5MVPScopeRepository()
module5_scope_repository = module5_mvp_scope_repository
