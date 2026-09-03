import uuid
import logging
from datetime import datetime
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.modules.mvp_scope.schemas import MVPScopeResponse, ScopeFeatureDecisionResponse, ScopeFeatureDecisionUpdate
from app.modules.mvp_scope.repository import mvp_scope_repository, scope_feature_decision_repository
from app.modules.mvp_scope.agent import mvp_scope_agent

from app.services.project import project_service
from app.modules.prioritization.repository import feature_prioritization_repository
from app.modules.mvp.repositories import feature_repository

logger = logging.getLogger(__name__)

class MVPScopeBuilderService:
    def get_scope(self, db: Session, project_id: uuid.UUID) -> MVPScopeResponse:
        scope = mvp_scope_repository.get_by_project(db, project_id)
        if not scope:
            raise HTTPException(status_code=404, detail="MVP Scope not found for this project.")
            
        # Format the response to group features by decision for the frontend
        resp = MVPScopeResponse.model_validate(scope)
        
        for decision_record in scope.decisions:
            dec_resp = ScopeFeatureDecisionResponse.model_validate(decision_record)
            
            # Hydrate with feature data
            if decision_record.feature:
                dec_resp.feature_name = decision_record.feature.title
                # Also fetch prioritization metrics for display
                prioritization = feature_prioritization_repository.get_by_feature(db, decision_record.feature_id)
                if prioritization:
                    dec_resp.rice_score = prioritization.rice_score
                    dec_resp.ice_score = prioritization.ice_score
                    dec_resp.moscow_category = prioritization.moscow_category
                
                dec_resp.complexity = decision_record.feature.estimated_effort
                
            resp.decisions.append(dec_resp)
            
            if dec_resp.decision == "Build Now":
                resp.build_now.append(dec_resp)
            elif dec_resp.decision == "Build Later":
                resp.build_later.append(dec_resp)
            else:
                resp.dont_build.append(dec_resp)
                
        # Sort internally by priority_score
        resp.build_now.sort(key=lambda x: x.priority_score, reverse=True)
        resp.build_later.sort(key=lambda x: x.priority_score, reverse=True)
        resp.dont_build.sort(key=lambda x: x.priority_score, reverse=True)
        
        return resp

    async def generate_scope(self, db: Session, project_id: uuid.UUID) -> MVPScopeResponse:
        # Check if already exists, recreate if so (or delete and start fresh)
        existing_scope = mvp_scope_repository.get_by_project(db, project_id)
        if existing_scope:
            mvp_scope_repository.delete(db, existing_scope.id)
            
        # Create new scope record
        scope = mvp_scope_repository.create(db, project_id)
        
        # Gather prioritized features
        priorities = feature_prioritization_repository.get_by_project(db, project_id)
        if not priorities:
            raise HTTPException(status_code=400, detail="No prioritized features found. Run prioritization first.")
            
        project = project_service.get_project(db, project_id)
        project_data = {"name": project.name, "description": project.description}
        
        # Serialize features for LLM
        feature_list = []
        for p in priorities:
            feat = feature_repository.get(db, p.feature_id)
            if feat:
                feature_list.append({
                    "id": str(p.feature_id),
                    "name": feat.title,
                    "rice_score": p.rice_score,
                    "ice_score": p.ice_score,
                    "moscow_category": p.moscow_category,
                    "complexity": feat.estimated_effort,
                    "priority_rank": p.priority_rank
                })

        try:
            # AI Inference
            ai_output = await mvp_scope_agent.generate_scope(project_data, feature_list)
            
            # Map decisions to DB
            for decision_item in ai_output.feature_decisions:
                # find original priority to transfer priority score
                original = next((f for f in feature_list if f["id"] == decision_item.feature_id), None)
                priority_score = 0
                if original:
                    # we can use RICE as the priority score for ordering
                    priority_score = original["rice_score"]
                    
                scope_feature_decision_repository.create(
                    db=db,
                    scope_id=scope.id,
                    feature_id=uuid.UUID(decision_item.feature_id),
                    decision=decision_item.decision,
                    reason=decision_item.reason,
                    priority_score=priority_score
                )
                
            # Save Insights
            mvp_scope_repository.update_insights(
                db=db, 
                db_obj=scope, 
                insights=ai_output.insights, 
                generated_at=datetime.now().isoformat()
            )
            
            return self.get_scope(db, project_id)
            
        except Exception as e:
            logger.error(f"Error generating scope: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    def update_feature_decision(self, db: Session, project_id: uuid.UUID, feature_id: uuid.UUID, update_data: ScopeFeatureDecisionUpdate) -> MVPScopeResponse:
        scope = mvp_scope_repository.get_by_project(db, project_id)
        if not scope:
            raise HTTPException(status_code=404, detail="MVP Scope not found.")
            
        decision_record = scope_feature_decision_repository.get_by_feature(db, scope.id, feature_id)
        if not decision_record:
            raise HTTPException(status_code=404, detail="Feature decision not found in this scope.")
            
        scope_feature_decision_repository.update(db, decision_record, update_data.decision)
        
        return self.get_scope(db, project_id)

mvp_scope_builder_service = MVPScopeBuilderService()
