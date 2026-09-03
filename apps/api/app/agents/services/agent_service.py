import logging
from typing import List, Optional
from app.agents.registry import AgentRegistry
from app.agents.base_agent import BaseAgent
from app.agents.schemas.agent_schema import AgentMetadata
from app.agents.state.project_state import ProjectState
from app.agents.exceptions import AgentExecutionException

logger = logging.getLogger(__name__)

class AgentService:
    """
    Service layer for direct interactions with individual agents outside the graph context.
    """

    @staticmethod
    def register_agent(agent: BaseAgent) -> None:
        """Registers an agent into the global registry."""
        AgentRegistry.register(agent)
        logger.info(f"Registered agent: {agent.metadata.name}")

    @staticmethod
    async def execute_agent(agent_name: str, state: ProjectState) -> ProjectState:
        """Executes a single agent manually."""
        agent = AgentRegistry.get_agent(agent_name)
        if not agent:
            raise AgentExecutionException(f"Agent '{agent_name}' not found in registry.")
        
        logger.info(f"Manually executing agent {agent_name}")
        return await agent.run(state)

    @staticmethod
    def get_agent_metadata(agent_name: str) -> Optional[AgentMetadata]:
        """Retrieves the metadata of a specific agent."""
        agent = AgentRegistry.get_agent(agent_name)
        return agent.metadata if agent else None

    @staticmethod
    def list_agents() -> List[str]:
        """Returns a list of all registered agent names."""
        return AgentRegistry.list_agents()
