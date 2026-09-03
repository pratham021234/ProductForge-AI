from abc import ABC, abstractmethod
from typing import Optional, Dict
from app.agents.state.project_state import ProjectState
from app.agents.exceptions import StatePersistenceError

class StateRepository(ABC):
    """
    Abstract base class for the Persistence Layer of ProjectState.
    Allows swapping between In-Memory, Redis, Postgres, or Qdrant without changing business logic.
    """
    
    @abstractmethod
    async def save_state(self, state: ProjectState) -> None:
        pass

    @abstractmethod
    async def load_state(self, project_id: str) -> Optional[ProjectState]:
        pass

    @abstractmethod
    async def delete_state(self, project_id: str) -> None:
        pass

    @abstractmethod
    async def state_exists(self, project_id: str) -> bool:
        pass

class InMemoryStateRepository(StateRepository):
    """
    Basic in-memory implementation for development and testing.
    """
    def __init__(self):
        self._store: Dict[str, ProjectState] = {}

    async def save_state(self, state: ProjectState) -> None:
        try:
            # We store a deepcopy (via model_copy or dict dump/load) to prevent reference bleeding
            self._store[state.metadata.project_id] = ProjectState(**state.model_dump())
        except Exception as e:
            raise StatePersistenceError(f"Failed to save state to memory: {str(e)}")

    async def load_state(self, project_id: str) -> Optional[ProjectState]:
        try:
            state = self._store.get(project_id)
            if state:
                return ProjectState(**state.model_dump())
            return None
        except Exception as e:
            raise StatePersistenceError(f"Failed to load state from memory: {str(e)}")

    async def delete_state(self, project_id: str) -> None:
        if project_id in self._store:
            del self._store[project_id]

    async def state_exists(self, project_id: str) -> bool:
        return project_id in self._store
