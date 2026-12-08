import logging
import uuid
from typing import List, Optional, Any
from datetime import datetime, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException

from app.repositories.feature_matrix import feature_matrix_repo
from app.repositories.project import project_repo
from app.repositories.competitor import competitor_repo, competitor_analysis_repo
from app.models.feature_matrix import FeatureMatrix
from app.services.feature_matrix_agent import FeatureMatrixAgent

logger = logging.getLogger(__name__)

class FeatureMatrixService:
    def __init__(self):
        self.agent = FeatureMatrixAgent()

    async def _build_matrix(self, db: AsyncSession, project_id: uuid.UUID) -> List[FeatureMatrix]:
        project = await project_repo.get(db, id=project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        analysis = await competitor_analysis_repo.get_by_project(db, project_id=project_id)
        if not analysis:
            raise HTTPException(status_code=404, detail="No competitors analyzed for this project")

        competitors = await competitor_repo.get_by_analysis(db, analysis_id=analysis.id)
        if not competitors:
            raise HTTPException(status_code=400, detail="Competitor list is empty. Add competitors first.")

        # Serialize competitors
        competitors_data = []
        for comp in competitors:
            c_detailed = await competitor_repo.get_with_research(db, comp.id)
            if c_detailed:
                competitors_data.append({
                    "id": str(c_detailed.id),
                    "name": c_detailed.name,
                    "description": c_detailed.description,
                    "strengths": [s.strength for s in getattr(c_detailed, "strengths", [])],
                    "ai_features": [f.feature for f in getattr(c_detailed, "ai_features", [])],
                    "integrations": [i.integration for i in getattr(c_detailed, "integrations", [])]
                })

        try:
            matrix_json = await self.agent.generate_matrix(project.description or project.name, competitors_data)
        except Exception as e:
            raise HTTPException(status_code=502, detail="AI generation failed")

        # Clear existing matrix
        await feature_matrix_repo.delete_by_project(db, project_id=project_id)

        features_list = matrix_json.get("features", [])
        for f_data in features_list:
            comp_support = {}
            for c_id, c_info in f_data.get("competitors", {}).items():
                comp_support[str(c_id)] = c_info.get("is_supported", False)
            fm = FeatureMatrix(
                project_id=project_id,
                feature=f_data.get("name", "Unknown Feature"),
                competitor_support=comp_support,
                status="COMPLETED"
            )
            db.add(fm)

        await db.commit()
        return await feature_matrix_repo.get_by_project(db, project_id)

    async def get_feature_matrix(self, db: AsyncSession, project_id: uuid.UUID) -> List[FeatureMatrix]:
        return await feature_matrix_repo.get_by_project(db, project_id)

    async def generate_feature_matrix(self, db: AsyncSession, project_id: uuid.UUID) -> List[FeatureMatrix]:
        matrix = await self.get_feature_matrix(db, project_id)
        if matrix:
            return matrix
        return await self._build_matrix(db, project_id)

    async def regenerate_feature_matrix(self, db: AsyncSession, project_id: uuid.UUID) -> List[FeatureMatrix]:
        return await self._build_matrix(db, project_id)

    def format_matrix_response(self, matrix_items: Any) -> dict:
        if not isinstance(matrix_items, list):
            matrix_items = [matrix_items] if matrix_items else []

        first_id = matrix_items[0].id if matrix_items else uuid.uuid4()
        project_id = matrix_items[0].project_id if matrix_items else uuid.uuid4()
        created_at = matrix_items[0].created_at if matrix_items else datetime.now(timezone.utc)

        features_resp = []
        for item in matrix_items:
            comp_map = {}
            for comp_key, supp in (item.competitor_support or {}).items():
                try:
                    c_id = uuid.UUID(comp_key)
                except Exception:
                    c_id = uuid.uuid5(uuid.NAMESPACE_DNS, comp_key)
                comp_map[str(c_id)] = {
                    "competitor_id": c_id,
                    "is_supported": bool(supp) if not isinstance(supp, str) else supp.lower() in ("true", "yes", "partial"),
                    "status_text": str(supp)
                }

            features_resp.append({
                "id": item.id,
                "name": item.feature or "Feature",
                "category": "Core Features",
                "product": {"is_supported": True, "status_text": "Supported"},
                "competitors": comp_map
            })

        return {
            "id": first_id,
            "project_id": project_id,
            "status": "COMPLETED",
            "created_at": created_at,
            "features": features_resp
        }

feature_matrix_service = FeatureMatrixService()
