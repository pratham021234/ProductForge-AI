import uuid
import logging
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.services.project import project_service
from app.agents.pm_agent.schemas import PMAgentState
from app.agents.pm_agent.agent import pm_agent_workflow

logger = logging.getLogger(__name__)

class PMAgentService:
    async def run_pm_agent(self, db: Session, project_id: uuid.UUID) -> dict:
        project = project_service.get_project(db, project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        # In a full system, we would fetch Idea Validation, Competitors, Personas from DB.
        # For this exercise, we mock the context aggregation based on the project description.
        context = {
            "project_name": project.name,
            "project_description": project.description,
            "market_type": "B2B SaaS",
            "target_audience": "Startups and SME"
        }

        # Initialize LangGraph State
        initial_state = PMAgentState(
            project_id=project_id,
            context=context,
            research_analysis={},
            feature_candidates=[],
            priority_scores=[],
            mvp_scope={},
            prds=[],
            status="INITIALIZED",
            errors=[]
        )

        try:
            # Execute Autonomous LangGraph Workflow
            final_state = await pm_agent_workflow.run(initial_state)
            
            if "ERROR" in final_state["status"]:
                logger.error(f"PM Agent failed: {final_state['errors']}")
                raise HTTPException(status_code=500, detail="PM Agent encountered an error during execution.")
            
            # (Note: In a true production run, the agents internally persist to DB, 
            # or we do one massive DB commit here using the final_state data)
            
            return {
                "status": "SUCCESS",
                "message": "Autonomous PM Agent completed successfully.",
                "features_generated": len(final_state.get("feature_candidates", [])),
                "mvp_scope_size": len(final_state.get("mvp_scope", {}).get("build_now", [])),
                "prds_generated": len(final_state.get("prds", []))
            }

        except Exception as e:
            logger.error(f"Failed to run PM Agent: {e}")
            raise HTTPException(status_code=500, detail=str(e))

pm_agent_service = PMAgentService()
