import logging
from app.agents.state.project_state import ProjectState
from app.agents.cost_agent.agent import CostAgent
from app.agents.utils.ai_provider import AIProvider

logger = logging.getLogger(__name__)

async def cost_node(state: ProjectState) -> ProjectState:
    logger.info("--- ENTERING COST NODE ---")
    
    ai_provider = AIProvider()
    agent = CostAgent(ai_provider=ai_provider)
    
    if isinstance(state, dict):
        validation_data = state.get("validation_data", {}) or {}
        pm_data = state.get("pm_data", {}) or {}
        roadmap_data = state.get("roadmap_data", {}) or {}
        architecture_data = state.get("architecture_data", {}) or {}
    else:
        validation_data = getattr(state, "validation_data", {}) or {}
        pm_data = getattr(state, "pm_data", {}) or {}
        roadmap_data = getattr(state, "roadmap_data", {}) or {}
        architecture_data = getattr(state, "architecture_data", {}) or {}
        
    cost_data = await agent.execute(
        validation_data=validation_data,
        pm_data=pm_data,
        roadmap_data=roadmap_data,
        architecture_data=architecture_data
    )
    
    if "error" in cost_data:
        if isinstance(state, dict):
            state["status"] = f"ERROR: Cost Agent failed - {cost_data['error']}"
        else:
            state.status = f"ERROR: Cost Agent failed - {cost_data['error']}"
    else:
        # Convert cost_data dict to CostState format? 
        # Actually in state_models.py CostState is different. I will append the raw dict so it's accessible.
        if isinstance(state, dict):
            state["cost_data"] = cost_data
            state["status"] = "SUCCESS"
        else:
            # Note: project_state doesn't have cost_data yet, but for safety:
            if not hasattr(state, "cost_data"):
                state.cost_data = cost_data
            else:
                state.cost_data = cost_data
            state.status = "SUCCESS"
        
    logger.info("--- EXITING COST NODE ---")
    return state
