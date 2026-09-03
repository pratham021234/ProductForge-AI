import logging
from app.agents.state.project_state import ProjectState
from app.agents.roadmap.roadmap_agent import RoadmapAgent
from app.agents.utils.ai_provider import AIProvider

logger = logging.getLogger(__name__)

async def roadmap_node(state: ProjectState) -> ProjectState:
    logger.info("--- ENTERING ROADMAP NODE ---")
    
    ai_provider = AIProvider()
    agent = RoadmapAgent(ai_provider=ai_provider)
    
    # Retrieve PM data needed for roadmap context
    if isinstance(state, dict):
        pm_data = state.get("pm_data", {})
    else:
        pm_data = getattr(state, "pm_data", {}) or {}
    
    roadmap_data = await agent.execute(pm_data)
    
    if "error" in roadmap_data:
        if isinstance(state, dict):
            state["status"] = f"ERROR: Roadmap Agent failed - {roadmap_data['error']}"
        else:
            state.status = f"ERROR: Roadmap Agent failed - {roadmap_data['error']}"
    else:
        if isinstance(state, dict):
            state["roadmap_data"] = roadmap_data
        else:
            state.roadmap_data = roadmap_data
        
    logger.info("--- EXITING ROADMAP NODE ---")
    return state
