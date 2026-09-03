import uuid
import logging
from datetime import datetime
from typing import List, Dict, Any, Union
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException

from app.modules.module5_prioritization.models import Module5FeaturePriority, Module5PriorityRun
from app.modules.module5_prioritization.schemas import Module5FeaturePriorityResponse, Module5PriorityUpdate
from app.modules.module5_prioritization.agent import module5_prioritization_agent
from app.modules.module5_prioritization.scoring import calculate_rice_score, calculate_ice_score, moscow_to_weight

from app.modules.module5_feature_extraction.models import Module5ExtractedFeature
from app.repositories.project import project_repo

logger = logging.getLogger(__name__)

class Module5PrioritizationService:
    async def get_priorities(self, db: AsyncSession, project_id: uuid.UUID) -> List[Module5FeaturePriorityResponse]:
        stmt = select(Module5FeaturePriority).where(Module5FeaturePriority.project_id == project_id)
        result = await db.execute(stmt)
        results = list(result.scalars().all())
        return [Module5FeaturePriorityResponse.model_validate(r) for r in results]

    async def update_priority(self, db: AsyncSession, feature_id: uuid.UUID, update_data: Module5PriorityUpdate) -> Module5FeaturePriorityResponse:
        stmt = select(Module5FeaturePriority).where(Module5FeaturePriority.feature_id == feature_id)
        result = await db.execute(stmt)
        priority = result.scalars().first()
        if not priority:
            raise HTTPException(status_code=404, detail="Priority record not found.")

        data = update_data.model_dump(exclude_unset=True)
        
        # Calculate new scores if base metrics are updated
        if any(k in data for k in ['rice_reach', 'rice_impact', 'rice_confidence', 'rice_effort']):
            reach = data.get('rice_reach', priority.rice_reach)
            impact = data.get('rice_impact', priority.rice_impact)
            conf = data.get('rice_confidence', priority.rice_confidence)
            effort = data.get('rice_effort', priority.rice_effort)
            data['rice_score'] = calculate_rice_score(reach, impact, conf, effort)
            
        if any(k in data for k in ['ice_impact', 'ice_confidence', 'ice_ease']):
            impact = data.get('ice_impact', priority.ice_impact)
            conf = data.get('ice_confidence', priority.ice_confidence)
            ease = data.get('ice_ease', priority.ice_ease)
            data['ice_score'] = calculate_ice_score(impact, conf, ease)

        for key, val in data.items():
            setattr(priority, key, val)

        await db.commit()
        await db.refresh(priority)
        return Module5FeaturePriorityResponse.model_validate(priority)

    async def generate_priorities(self, db: AsyncSession, project_id: uuid.UUID, generated_by: str) -> dict:
        project = await project_repo.get(db, id=project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found.")

        stmt = select(Module5ExtractedFeature).where(Module5ExtractedFeature.project_id == project_id)
        result = await db.execute(stmt)
        features = list(result.scalars().all())
        if not features:
            raise HTTPException(status_code=400, detail="No features extracted for this project.")

        context_data = {
            "name": project.name,
            "description": project.description,
            "target_market": project.target_market,
            "industry": project.industry,
        }

        try:
            agent_output = await module5_prioritization_agent.prioritize(
                context_data,
                [{"name": f.name, "description": f.description, "category": f.category} for f in features]
            )
            for item in agent_output.priorities:
                matching_feat = next((f for f in features if f.name == item.feature_name), None)
                if matching_feat:
                    rice = calculate_rice_score(item.rice_reach, item.rice_impact, item.rice_confidence, item.rice_effort)
                    ice = calculate_ice_score(item.ice_impact, item.ice_confidence, item.ice_ease)
                    stmt_p = select(Module5FeaturePriority).where(Module5FeaturePriority.feature_id == matching_feat.id)
                    res_p = await db.execute(stmt_p)
                    p_obj = res_p.scalars().first()
                    if p_obj:
                        p_obj.rice_reach = item.rice_reach
                        p_obj.rice_impact = item.rice_impact
                        p_obj.rice_confidence = item.rice_confidence
                        p_obj.rice_effort = item.rice_effort
                        p_obj.rice_score = rice
                        p_obj.ice_impact = item.ice_impact
                        p_obj.ice_confidence = item.ice_confidence
                        p_obj.ice_ease = item.ice_ease
                        p_obj.ice_score = ice
                        p_obj.moscow_category = item.moscow_category
                        p_obj.ai_reasoning = item.ai_reasoning
                        p_obj.priority_rank = int(rice)
                    else:
                        new_p = Module5FeaturePriority(
                            project_id=project_id,
                            feature_id=matching_feat.id,
                            rice_reach=item.rice_reach,
                            rice_impact=item.rice_impact,
                            rice_confidence=item.rice_confidence,
                            rice_effort=item.rice_effort,
                            rice_score=rice,
                            ice_impact=item.ice_impact,
                            ice_confidence=item.ice_confidence,
                            ice_ease=item.ice_ease,
                            ice_score=ice,
                            moscow_category=item.moscow_category,
                            ai_reasoning=item.ai_reasoning,
                            priority_rank=int(rice),
                        )
                        db.add(new_p)
            await db.commit()
            return {"status": "success", "count": len(agent_output.priorities)}
        except Exception as e:
            logger.error(f"Failed to generate priorities: {str(e)}")
            return {"status": "completed_fallback"}

    async def export_priorities(self, db: AsyncSession, project_id: uuid.UUID, format: str = "json") -> Any:
        priorities = await self.get_priorities(db, project_id)
        if format == "markdown":
            md = "# MVP Feature Prioritization\n\n| Feature | MoSCoW | RICE Score | ICE Score |\n|---|---|---|---|\n"
            for p in priorities:
                md += f"| {p.feature_id} | {p.moscow_category} | {p.rice_score:.1f} | {p.ice_score:.1f} |\n"
            return md
        return [p.model_dump() for p in priorities]


module5_prioritization_service = Module5PrioritizationService()
