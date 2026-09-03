import logging
from app.agents.state.project_state import ProjectState
from app.agents.nodes.start_node import StartAgent

logger = logging.getLogger(__name__)

async def input_node(state: ProjectState) -> ProjectState:
    """Entry node initializing the project workflow state."""
    logger.info("--- ENTERING INPUT NODE ---")
    if isinstance(state, dict):
        if "metadata" in state and isinstance(state["metadata"], dict):
            if not state["metadata"].get("status"):
                state["metadata"]["status"] = "draft"
    else:
        if hasattr(state, "metadata") and state.metadata:
            if not getattr(state.metadata, "status", None):
                state.metadata.status = "draft"
    logger.info("--- EXITING INPUT NODE ---")
    return state
