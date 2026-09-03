import logging
from app.agents.state.project_state import ProjectState
from app.agents.persona.persona_agent import PersonaAgent
from app.agents.utils.ai_provider import AIProvider

logger = logging.getLogger(__name__)

async def persona_node(state: ProjectState) -> ProjectState:
    """Node representing the Persona Agent."""
    logger.info("--- ENTERING PERSONA NODE ---")
    ai_provider = AIProvider()
    agent = PersonaAgent(ai_provider=ai_provider)
    new_state = await agent.execute(state)
    logger.info("--- EXITING PERSONA NODE ---")
    return new_state
