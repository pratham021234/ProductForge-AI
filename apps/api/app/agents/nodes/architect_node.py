import logging
from app.agents.state.project_state import ProjectState
from app.agents.architect.architect_agent import ArchitectAgent
from app.agents.utils.ai_provider import AIProvider

logger = logging.getLogger(__name__)

async def architect_node(state: ProjectState) -> ProjectState:
    logger.info("--- ENTERING ARCHITECT NODE ---")
    
    ai_provider = AIProvider()
    agent = ArchitectAgent(ai_provider=ai_provider)
    
    # Architect uses PM data heavily for logic and requirements
    if isinstance(state, dict):
        pm_data = state.get("pm_data", {})
    else:
        pm_data = getattr(state, "pm_data", {}) or {}
    
    architect_data = await agent.execute(pm_data)
    
    if "error" in architect_data:
        if isinstance(state, dict):
            state["status"] = f"ERROR: Architect Agent failed - {architect_data['error']}"
        else:
            state.status = f"ERROR: Architect Agent failed - {architect_data['error']}"
    else:
        if isinstance(state, dict):
            state["architecture_data"] = architect_data
            state["status"] = "SUCCESS"
        else:
            state.architecture_data = architect_data
            state.status = "SUCCESS"
        
    logger.info("--- EXITING ARCHITECT NODE ---")
    return state
