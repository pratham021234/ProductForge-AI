import logging
from typing import Optional
from datetime import datetime
from app.agents.state.project_state import ProjectState
from app.agents.state.state_models import (
    ValidationState, CompetitorState, PersonaState, 
    MVPState, RoadmapState, ArchitectureState, 
    CostState, PredictionState
)
from app.agents.state.state_validator import StateValidator
from app.agents.state.state_repository import StateRepository, InMemoryStateRepository
from app.agents.state.versioning import VersioningSystem
from app.agents.exceptions import StateUpdateError

logger = logging.getLogger(__name__)

class StateManager:
    """
    Centralized service for managing all state updates in the Agent Communication Layer.
    Ensures validation, versioning, persistence, and timestamps are handled atomatically.
    """

    def __init__(self, repository: Optional[StateRepository] = None, versioning: Optional[VersioningSystem] = None):
        self.repository = repository or InMemoryStateRepository()
        self.versioning = versioning or VersioningSystem()

    async def _commit_update(self, state: ProjectState, agent_name: str, summary: str) -> None:
        """
        Internal method to validate, version, and save state after an update.
        """
        try:
            # 1. Update timestamp
            state.metadata.updated_at = datetime.utcnow()
            
            # 2. Validate integrity (throws if invalid)
            StateValidator.validate_integrity(state)
            
            # 3. Create historical version (also increments state.metadata.version)
            self.versioning.create_version(state, agent_responsible=agent_name, change_summary=summary)
            
            # 4. Persist to repository
            await self.repository.save_state(state)
            
            logger.info(f"State committed successfully. New version: {state.metadata.version}")
        except Exception as e:
            logger.error(f"Failed to commit state update: {str(e)}")
            raise StateUpdateError(f"Failed to commit state update: {str(e)}")

    async def update_validation(self, state: ProjectState, validation_data: ValidationState, agent_name: str = "ValidationAgent") -> ProjectState:
        validation_data.completed_at = datetime.utcnow()
        state.validation = validation_data
        await self._commit_update(state, agent_name, "Updated Validation State")
        return state

    async def update_competitors(self, state: ProjectState, competitor_data: CompetitorState, agent_name: str = "CompetitorAgent") -> ProjectState:
        competitor_data.completed_at = datetime.utcnow()
        state.competitors = competitor_data
        await self._commit_update(state, agent_name, "Updated Competitor State")
        return state

    async def update_personas(self, state: ProjectState, persona_data: PersonaState, agent_name: str = "PersonaAgent") -> ProjectState:
        persona_data.completed_at = datetime.utcnow()
        state.personas = persona_data
        await self._commit_update(state, agent_name, "Updated Persona State")
        return state

    async def update_mvp(self, state: ProjectState, mvp_data: MVPState, agent_name: str = "MVPAgent") -> ProjectState:
        mvp_data.completed_at = datetime.utcnow()
        state.mvp = mvp_data
        await self._commit_update(state, agent_name, "Updated MVP State")
        return state

    async def update_roadmap(self, state: ProjectState, roadmap_data: RoadmapState, agent_name: str = "RoadmapAgent") -> ProjectState:
        roadmap_data.completed_at = datetime.utcnow()
        state.roadmap = roadmap_data
        await self._commit_update(state, agent_name, "Updated Roadmap State")
        return state

    async def update_architecture(self, state: ProjectState, architecture_data: ArchitectureState, agent_name: str = "ArchitectAgent") -> ProjectState:
        architecture_data.completed_at = datetime.utcnow()
        state.architecture = architecture_data
        await self._commit_update(state, agent_name, "Updated Architecture State")
        return state

    async def update_cost(self, state: ProjectState, cost_data: CostState, agent_name: str = "CostAgent") -> ProjectState:
        cost_data.completed_at = datetime.utcnow()
        state.cost = cost_data
        await self._commit_update(state, agent_name, "Updated Cost Estimation State")
        return state

    async def update_prediction(self, state: ProjectState, prediction_data: PredictionState, agent_name: str = "PredictionAgent") -> ProjectState:
        prediction_data.completed_at = datetime.utcnow()
        state.ml_prediction = prediction_data
        await self._commit_update(state, agent_name, "Updated ML Prediction State")
        return state
