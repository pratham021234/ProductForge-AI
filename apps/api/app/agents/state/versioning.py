from typing import Dict, Any, List, Optional
from datetime import datetime
from app.agents.state.project_state import ProjectState
from app.agents.exceptions import StateVersioningError
import logging

logger = logging.getLogger(__name__)

class StateVersionRecord:
    def __init__(self, version: int, timestamp: datetime, agent_responsible: Optional[str], change_summary: str, snapshot: Dict[str, Any]):
        self.version = version
        self.timestamp = timestamp
        self.agent_responsible = agent_responsible
        self.change_summary = change_summary
        self.snapshot = snapshot

class VersioningSystem:
    """
    In-memory state history manager (typically backed by DB repository).
    Tracks historical snapshots of the state.
    """
    
    def __init__(self):
        # In a real system, this would fetch from a database repository
        self._history: Dict[str, List[StateVersionRecord]] = {}

    def create_version(self, state: ProjectState, agent_responsible: Optional[str] = None, change_summary: str = "State updated") -> None:
        """
        Takes a snapshot of the current state, increments version, and stores the history.
        """
        project_id = state.metadata.project_id
        
        if project_id not in self._history:
            self._history[project_id] = []
            
        # Increment version BEFORE snapshot
        state.metadata.version += 1
        
        snapshot = state.model_dump(mode="json")
        record = StateVersionRecord(
            version=state.metadata.version,
            timestamp=datetime.utcnow(),
            agent_responsible=agent_responsible,
            change_summary=change_summary,
            snapshot=snapshot
        )
        self._history[project_id].append(record)
        logger.debug(f"Created version {state.metadata.version} for project {project_id}")

    def list_versions(self, project_id: str) -> List[Dict[str, Any]]:
        if project_id not in self._history:
            return []
            
        return [
            {
                "version": r.version,
                "timestamp": r.timestamp.isoformat(),
                "agent_responsible": r.agent_responsible,
                "change_summary": r.change_summary
            }
            for r in reversed(self._history[project_id])
        ]

    def rollback_version(self, project_id: str, target_version: int) -> ProjectState:
        """
        Retrieves a historical snapshot and deserializes it back to a ProjectState.
        """
        if project_id not in self._history:
            raise StateVersioningError(f"No history found for project {project_id}")
            
        for record in self._history[project_id]:
            if record.version == target_version:
                logger.info(f"Rolling back project {project_id} to version {target_version}")
                return ProjectState(**record.snapshot)
                
        raise StateVersioningError(f"Version {target_version} not found for project {project_id}")
