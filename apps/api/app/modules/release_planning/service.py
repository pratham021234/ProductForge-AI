import uuid
import logging
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.modules.release_planning.schemas import ReleasePlanResponse, ReleaseResponse, ReleaseFeatureResponse, MilestoneResponse, SprintResponse
from app.modules.release_planning.repository import release_plan_repository, release_repository, release_feature_repository, milestone_repository, sprint_repository
from app.modules.release_planning.agent import release_planning_agent

from app.services.project import project_service
from app.modules.mvp_scope.repository import mvp_scope_repository
from app.modules.prioritization.repository import feature_prioritization_repository
from app.modules.mvp.repositories import feature_repository

logger = logging.getLogger(__name__)

class ReleasePlanningService:
    def get_plan(self, db: Session, project_id: uuid.UUID) -> ReleasePlanResponse:
        plan = release_plan_repository.get_by_project(db, project_id)
        if not plan:
            raise HTTPException(status_code=404, detail="Release Plan not found.")
            
        resp = ReleasePlanResponse.model_validate(plan)
        
        # Populate feature names manually as they're not fully eagerly loaded in this shape
        for r_idx, rel in enumerate(resp.releases):
            for f_idx, feat in enumerate(rel.features):
                db_feat = feature_repository.get(db, feat.feature_id)
                if db_feat:
                    resp.releases[r_idx].features[f_idx].feature_name = db_feat.title
                    
        # Sort versions logically (e.g. 1.0 -> 1.1 -> 2.0)
        resp.releases.sort(key=lambda x: x.version)
        for r in resp.releases:
            r.sprints.sort(key=lambda s: s.sprint_number)
            r.features.sort(key=lambda f: f.sequence)
            
        return resp

    async def generate_plan(self, db: Session, project_id: uuid.UUID) -> ReleasePlanResponse:
        # Check if already exists, clean up
        existing = release_plan_repository.get_by_project(db, project_id)
        if existing:
            release_plan_repository.delete(db, existing.id)

        # 1. Fetch Scope and Prioritization
        scope = mvp_scope_repository.get_by_project(db, project_id)
        if not scope:
            raise HTTPException(status_code=400, detail="MVP Scope must be built before Release Planning.")
            
        project = project_service.get_project(db, project_id)
        project_data = {"name": project.name, "description": project.description}

        # 2. Deterministic Rules for Bucketing
        # "Build Now" -> 1.0 (MVP)
        # "Build Later" -> 1.1 or 2.0 based on complexity/priority
        # "Don't Build" -> Ignored
        
        buckets = {
            "1.0": [],
            "1.1": [],
            "2.0": []
        }
        
        for decision in scope.decisions:
            if decision.decision == "Don't Build":
                continue
                
            feat_db = feature_repository.get(db, decision.feature_id)
            pri_db = feature_prioritization_repository.get_by_feature(db, decision.feature_id)
            if not feat_db or not pri_db: continue
            
            f_data = {
                "feature_id": str(decision.feature_id),
                "name": feat_db.title,
                "score": pri_db.rice_score,
                "effort": feat_db.estimated_effort or "medium",
                "moscow": pri_db.moscow_category,
                "scope_decision": decision.decision
            }
            
            if decision.decision == "Build Now":
                buckets["1.0"].append(f_data)
            elif decision.decision == "Build Later":
                if pri_db.moscow_category == "Should Have" and f_data["effort"] in ["low", "medium"]:
                    buckets["1.1"].append(f_data)
                else:
                    buckets["2.0"].append(f_data)
                    
        # Filter out empty buckets
        buckets = {k: v for k, v in buckets.items() if len(v) > 0}
        
        if not buckets:
             raise HTTPException(status_code=400, detail="No features available to plan.")

        # 3. Call AI Agent
        plan = release_plan_repository.create(db, project_id, title=f"{project.name} Product Roadmap")
        
        try:
            ai_output = await release_planning_agent.generate_release_plan(project_data, buckets)
            
            # 4. Save to DB
            for release_data in ai_output.releases:
                release_db = release_repository.create(
                    db, 
                    release_plan_id=plan.id,
                    version=release_data.version,
                    name=release_data.name,
                    goal=release_data.goal
                )
                
                # Features
                seq = 0
                for f_id_str in release_data.feature_ids:
                    # search buckets for effort/score
                    orig_f = None
                    for b in buckets.values():
                        for f in b:
                            if f["feature_id"] == f_id_str:
                                orig_f = f
                                break
                    
                    release_feature_repository.create(
                        db,
                        release_id=release_db.id,
                        feature_id=uuid.UUID(f_id_str),
                        priority_score=int(orig_f["score"]) if orig_f else 0,
                        estimated_effort=orig_f["effort"] if orig_f else "medium",
                        sequence=seq
                    )
                    seq += 1
                    
                # Sprints
                for sprint_data in release_data.sprints:
                    sprint_repository.create(
                        db,
                        release_id=release_db.id,
                        sprint_number=sprint_data.sprint_number,
                        title=sprint_data.title,
                        duration_weeks=sprint_data.duration_weeks,
                        objective=sprint_data.objective
                    )
                    
                # Milestones
                for ms_data in release_data.milestones:
                    milestone_repository.create(
                        db,
                        release_id=release_db.id,
                        title=ms_data.title,
                        description=ms_data.description
                    )

            return self.get_plan(db, project_id)
            
        except Exception as e:
            logger.error(f"Error in Release Planning: {e}")
            release_plan_repository.delete(db, plan.id) # cleanup
            raise HTTPException(status_code=500, detail=str(e))

release_planning_service = ReleasePlanningService()
