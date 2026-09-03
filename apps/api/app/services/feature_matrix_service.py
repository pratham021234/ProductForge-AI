import logging
import uuid
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException

from app.repositories.feature_matrix import feature_matrix_repo
from app.repositories.project import project_repo
from app.repositories.competitor import competitor_repo, competitor_analysis_repo
from app.models.feature_matrix import FeatureMatrix, Feature, CompetitorFeatureMapping, ProductFeatureMapping
from app.services.feature_matrix_agent import FeatureMatrixAgent

logger = logging.getLogger(__name__)

class FeatureMatrixService:
    def __init__(self):
        self.agent = FeatureMatrixAgent()

    async def _build_matrix(self, db: AsyncSession, project_id: uuid.UUID) -> FeatureMatrix:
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
            # Need to get with research data
            c_detailed = await competitor_repo.get_with_research(db, comp.id)
            if c_detailed:
                competitors_data.append({
                    "id": str(c_detailed.id),
                    "name": c_detailed.name,
                    "description": c_detailed.description,
                    "strengths": [s.strength for s in c_detailed.strengths],
                    "ai_features": [f.feature for f in c_detailed.ai_features],
                    "integrations": [i.integration for i in c_detailed.integrations]
                })

        try:
            matrix_json = await self.agent.generate_matrix(project.description or project.name, competitors_data)
        except Exception as e:
            raise HTTPException(status_code=502, detail="AI generation failed")

        # Clear existing matrix
        await feature_matrix_repo.delete_by_project(db, project_id=project_id)

        # Create new matrix
        matrix = FeatureMatrix(project_id=project_id, status="COMPLETED")
        db.add(matrix)
        await db.flush()

        # Parse AI results and insert rows
        features_list = matrix_json.get("features", [])
        for f_data in features_list:
            feature = Feature(
                matrix_id=matrix.id,
                name=f_data.get("name", "Unknown Feature"),
                category=f_data.get("category", "Core Features")
            )
            db.add(feature)
            await db.flush()

            prod = f_data.get("product_idea", {})
            p_mapping = ProductFeatureMapping(
                feature_id=feature.id,
                is_supported=prod.get("is_supported", False),
                status_text=prod.get("status_text", "Planned")
            )
            db.add(p_mapping)

            comps = f_data.get("competitors", {})
            for comp_id_str, comp_data in comps.items():
                try:
                    c_uuid = uuid.UUID(comp_id_str)
                    c_mapping = CompetitorFeatureMapping(
                        feature_id=feature.id,
                        competitor_id=c_uuid,
                        is_supported=comp_data.get("is_supported", False),
                        status_text=comp_data.get("status_text", "No")
                    )
                    db.add(c_mapping)
                except Exception:
                    pass # Invalid UUID from AI

        await db.commit()
        return await feature_matrix_repo.get_by_project(db, project_id)

    async def get_feature_matrix(self, db: AsyncSession, project_id: uuid.UUID) -> Optional[FeatureMatrix]:
        return await feature_matrix_repo.get_by_project(db, project_id)

    async def generate_feature_matrix(self, db: AsyncSession, project_id: uuid.UUID) -> FeatureMatrix:
        matrix = await self.get_feature_matrix(db, project_id)
        if matrix:
            return matrix
        return await self._build_matrix(db, project_id)

    async def regenerate_feature_matrix(self, db: AsyncSession, project_id: uuid.UUID) -> FeatureMatrix:
        return await self._build_matrix(db, project_id)

    def format_matrix_response(self, matrix: FeatureMatrix) -> dict:
        features_resp = []
        for feature in matrix.features:
            comp_map = {}
            for cm in feature.competitor_mappings:
                comp_map[str(cm.competitor_id)] = {
                    "competitor_id": cm.competitor_id,
                    "is_supported": cm.is_supported,
                    "status_text": cm.status_text
                }
            
            prod_map = None
            if feature.product_mapping:
                prod_map = {
                    "is_supported": feature.product_mapping.is_supported,
                    "status_text": feature.product_mapping.status_text
                }

            features_resp.append({
                "id": feature.id,
                "name": feature.name,
                "category": feature.category,
                "product": prod_map,
                "competitors": comp_map
            })

        return {
            "id": matrix.id,
            "project_id": matrix.project_id,
            "status": matrix.status,
            "created_at": matrix.created_at,
            "features": features_resp
        }

feature_matrix_service = FeatureMatrixService()
