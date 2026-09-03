from typing import Dict, List, Optional, Type
from app.agents.base_agent import BaseAgent

class AgentRegistry:
    """
    Centralized registry for dynamically loading and accessing agents.
    Implemented as a Singleton.
    """
    _instance = None
    _agents: Dict[str, BaseAgent] = {}

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(AgentRegistry, cls).__new__(cls)
            cls._instance._agents = {}
        return cls._instance

    @classmethod
    def register(cls, agent: BaseAgent) -> None:
        """Registers an agent instance."""
        inst = cls()
        inst._agents[agent.metadata.name] = agent

    @classmethod
    def get_agent(cls, name: str) -> Optional[BaseAgent]:
        """Retrieves an agent by name."""
        return cls()._agents.get(name)

    @classmethod
    def list_agents(cls) -> List[str]:
        """Lists all registered agent names."""
        return list(cls()._agents.keys())

    @classmethod
    def remove_agent(cls, name: str) -> None:
        """Removes an agent from the registry."""
        inst = cls()
        if name in inst._agents:
            del inst._agents[name]

    @classmethod
    def exists(cls, name: str) -> bool:
        """Checks if an agent is registered."""
        return name in cls()._agents
