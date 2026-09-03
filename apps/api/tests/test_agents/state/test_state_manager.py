import pytest
from app.agents.state.project_state import ProjectState
from app.agents.state.state_models import IdeaState, MetadataState, ValidationState, MVPState, RoadmapState
from app.agents.state.state_manager import StateManager
from app.agents.state.execution_tracker import ExecutionTracker
from app.agents.state.constants import WorkflowStatus

@pytest.fixture
def base_state():
    return ProjectState(
        metadata=MetadataState(project_id="test-proj"),
        idea=IdeaState(idea="Test Idea")
    )

@pytest.fixture
def state_manager():
    return StateManager()

@pytest.mark.asyncio
async def test_update_validation(base_state, state_manager):
    val_data = ValidationState(is_valid=True, score=95)
    
    initial_version = base_state.metadata.version
    
    updated_state = await state_manager.update_validation(base_state, val_data)
    
    assert updated_state.validation.score == 95
    assert updated_state.metadata.version == initial_version + 1
    
    # Check if saved to repository
    exists = await state_manager.repository.state_exists("test-proj")
    assert exists
    
    # Check version history
    versions = state_manager.versioning.list_versions("test-proj")
    assert len(versions) == 1
    assert versions[0]["change_summary"] == "Updated Validation State"

@pytest.mark.asyncio
async def test_execution_tracker(base_state):
    ExecutionTracker.start_workflow(base_state)
    assert base_state.metadata.status == WorkflowStatus.RUNNING
    assert base_state.execution.workflow_started_at is not None
    
    ExecutionTracker.log_agent_start(base_state, "ValidationAgent")
    assert base_state.execution.current_agent == "ValidationAgent"
    assert len(base_state.execution.agent_logs) == 1
    
    ExecutionTracker.log_agent_success(base_state, "ValidationAgent", duration=1.5)
    assert "ValidationAgent" in base_state.execution.completed_agents
    assert base_state.execution.current_agent is None
    assert len(base_state.execution.agent_logs) == 2

@pytest.mark.asyncio
async def test_rollback_version(base_state, state_manager):
    # Update 1
    val_data = ValidationState(is_valid=True, score=80)
    await state_manager.update_validation(base_state, val_data)
    v2_version = base_state.metadata.version # Should be 2
    
    # Update 2
    val_data2 = ValidationState(is_valid=True, score=90)
    await state_manager.update_validation(base_state, val_data2)
    
    assert base_state.validation.score == 90
    assert base_state.metadata.version == 3
    
    # Rollback to v2
    restored_state = state_manager.versioning.rollback_version("test-proj", v2_version)
    assert restored_state.validation.score == 80
    assert restored_state.metadata.version == 2
