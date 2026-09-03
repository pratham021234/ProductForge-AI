from typing import Optional, Any
import uuid
from sqlalchemy.orm import Session
from app.modules.module5_mvp_scope.repository import module5_mvp_scope_repository

class MVPGeneratorRepository:
    def get_latest_by_project(self, db: Session, project_id: uuid.UUID) -> Optional[Any]:
        return module5_mvp_scope_repository.get_latest_by_project(db, project_id)

mvp_generator_repository = MVPGeneratorRepository()

__all__ = ["mvp_generator_repository", "MVPGeneratorRepository"]
