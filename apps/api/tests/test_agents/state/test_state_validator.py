import pytest
from app.agents.state.project_state import ProjectState
from app.agents.state.state_models import IdeaState, MetadataState, ValidationState, MVPState, RoadmapState
from app.agents.state.state_validator import StateValidator
from app.agents.exceptions import StateValidationError, WorkflowIntegrityError

@pytest.fixture
def base_state():
    return ProjectState(
        metadata=MetadataState(project_id="test-proj"),
        idea=IdeaState(idea="Test Idea")
    )

def test_validate_required_fields_success(base_state):
    # Should not raise
    StateValidator.validate_required_fields(base_state)

def test_validate_required_fields_failure():
    state = ProjectState(
        metadata=MetadataState(project_id="test"),
        idea=IdeaState(idea="") # Empty idea
    )
    with pytest.raises(StateValidationError):
        StateValidator.validate_required_fields(state)

def test_validate_dependencies_success(base_state):
    base_state.mvp = MVPState()
    base_state.roadmap = RoadmapState()
    # Should not raise since MVP is present
    StateValidator.validate_dependencies(base_state)

def test_validate_dependencies_failure(base_state):
    base_state.roadmap = RoadmapState()
    # Should raise WorkflowIntegrityError because MVP is missing
    with pytest.raises(WorkflowIntegrityError):
        StateValidator.validate_dependencies(base_state)
