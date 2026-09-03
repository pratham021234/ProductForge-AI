import logging
from app.agents.state.project_state import ProjectState
from app.agents.competitor.competitor_agent import CompetitorAgent
from app.agents.utils.ai_provider import AIProvider

logger = logging.getLogger(__name__)

async def competitor_node(state: ProjectState) -> ProjectState:
    """Node representing the Competitor Agent."""
    logger.info("--- ENTERING COMPETITOR NODE ---")
    ai_provider = AIProvider()
    agent = CompetitorAgent(ai_provider=ai_provider)
    new_state = await agent.execute(state)
    logger.info("--- EXITING COMPETITOR NODE ---")
    return new_state
