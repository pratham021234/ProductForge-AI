import logging
from app.agents.state.project_state import ProjectState
from app.agents.pm_agent.agent import PMAgent
from app.agents.pm_agent.schemas import PMAgentState
from app.agents.utils.ai_provider import AIProvider

logger = logging.getLogger(__name__)

async def pm_node(state: ProjectState) -> ProjectState:
    """Node representing the Product Manager Agent."""
    logger.info("--- ENTERING PM NODE ---")
    ai_provider = AIProvider()
    agent = PMAgent(ai_provider=ai_provider)
    
    if isinstance(state, dict):
        project_id = state.get("project_id") or state.get("metadata", {}).get("project_id")
        val_data = state.get("validation_data", {})
        comp_data = state.get("competitor_data", {})
        pers_data = state.get("persona_data", {})
    else:
        project_id = getattr(state, "project_id", None) or (state.metadata.project_id if hasattr(state, "metadata") else None)
        val_data = getattr(state, "validation_data", {}) or {}
        comp_data = getattr(state, "competitor_data", {}) or {}
        pers_data = getattr(state, "persona_data", {}) or {}
    
    # Initialize PM Agent state
    pm_state: PMAgentState = {
        "project_id": project_id,
        "validation_data": val_data,
        "competitor_data": comp_data,
        "persona_data": pers_data,
        "features": [],
        "strategy": {},
        "recommendations": [],
        "status": "RUNNING"
    }
    
    # Execute agent
    new_pm_state = await agent.execute(pm_state)
    
    # Merge results back into global state
    pm_data = {
        "features": new_pm_state.get("features", []),
        "strategy": new_pm_state.get("strategy", {}),
        "recommendations": new_pm_state.get("recommendations", [])
    }
    
    if isinstance(state, dict):
        state["pm_data"] = pm_data
        if "ERROR" in str(new_pm_state.get("status", "")):
            state["status"] = new_pm_state["status"]
    else:
        state.pm_data = pm_data
        if "ERROR" in str(new_pm_state.get("status", "")):
            state.status = new_pm_state["status"]
    
    logger.info("--- EXITING PM NODE ---")
    return state
