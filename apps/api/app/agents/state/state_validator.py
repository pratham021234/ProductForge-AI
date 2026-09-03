from typing import Any
from app.agents.state.project_state import ProjectState
from app.agents.exceptions import StateValidationError, WorkflowIntegrityError

class StateValidator:
    """
    Validates cross-module dependencies and integrity rules within ProjectState.
    """

    @staticmethod
    def validate_integrity(state: ProjectState) -> None:
        """
        Runs full integrity validation across the entire ProjectState.
        """
        StateValidator.validate_required_fields(state)
        StateValidator.validate_dependencies(state)

    @staticmethod
    def validate_required_fields(state: ProjectState) -> None:
        if not state.idea or not state.idea.idea:
            raise StateValidationError("Project idea is required.", invalid_fields=["idea"])
        
        if not state.metadata or not state.metadata.project_id:
            raise StateValidationError("Project ID in metadata is required.", invalid_fields=["metadata.project_id"])

    @staticmethod
    def validate_dependencies(state: ProjectState) -> None:
        """
        Validates logical business dependencies between modules.
        For example: Roadmap requires MVP.
        """
        
        if state.roadmap and not state.mvp:
            raise WorkflowIntegrityError("Roadmap cannot be populated if MVP is missing.")
            
        if state.architecture and not state.roadmap:
            raise WorkflowIntegrityError("Architecture cannot be populated if Roadmap is missing.")
            
        if state.cost and not state.architecture:
            raise WorkflowIntegrityError("Cost estimation cannot be populated if Architecture is missing.")
