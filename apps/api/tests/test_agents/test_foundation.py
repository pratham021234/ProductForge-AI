import pytest
from app.agents.state.project_state import ProjectState
from app.agents.state.state_models import MetadataState, IdeaState
from app.agents.schemas.agent_schema import AgentMetadata
from app.agents.base_agent import BaseAgent
from app.agents.registry import AgentRegistry
from app.agents.graph_builder import GraphBuilder
from app.agents.services.graph_service import GraphService
from app.agents.services.agent_service import AgentService
from app.agents.state.state_validator import StateValidator
from app.agents.exceptions import StateValidationException
from app.agents.nodes.dummy_node import DummyValidationAgent

class MockAgent(BaseAgent):
    def get_metadata(self) -> AgentMetadata:
        return AgentMetadata(name="mock_agent", description="A mock agent.")
    
    async def execute(self, state: ProjectState) -> ProjectState:
        # mock execution
        return state

@pytest.fixture
def initial_state():
    return ProjectState(
        metadata=MetadataState(project_id="test_123"),
        idea=IdeaState(idea="Test AI Idea")
    )

def test_state_validator_valid(initial_state):
    StateValidator.validate_required_fields(initial_state)

def test_state_validator_invalid():
    with pytest.raises(StateValidationException):
        invalid_state = ProjectState(
            metadata=MetadataState(project_id=""),
            idea=IdeaState(idea="")
        )
        StateValidator.validate_required_fields(invalid_state)

def test_agent_registry():
    agent = MockAgent()
    AgentRegistry.register(agent)
    assert AgentRegistry.exists("mock_agent")
    
    retrieved = AgentRegistry.get_agent("mock_agent")
    assert retrieved is not None
    assert retrieved.metadata.name == "mock_agent"
    
    assert "mock_agent" in AgentRegistry.list_agents()
    
    AgentRegistry.remove_agent("mock_agent")
    assert not AgentRegistry.exists("mock_agent")

@pytest.mark.asyncio
async def test_base_agent_execution(initial_state):
    agent = MockAgent()
    result = await agent.run(initial_state)
    assert result is not None

@pytest.mark.asyncio
async def test_dummy_validation_agent(initial_state):
    agent = DummyValidationAgent()
    result = await agent.run(initial_state)
    assert result.validation.score == 85

def test_graph_builder(initial_state):
    builder = GraphBuilder()
    agent = MockAgent()
    builder.add_node("mock_node", agent.run)
    builder.add_edge("START", "mock_node")
    builder.add_edge("mock_node", "END")
    graph = builder.build()
    assert graph is not None

@pytest.mark.asyncio
async def test_graph_service():
    service = GraphService()
    initial_data = {
        "metadata": {"project_id": "proj_xyz"},
        "idea": {"idea": "An AI test project"}
    }
    result = await service.run_graph(initial_data)
    assert result.metadata.status == "draft" # or updated based on graph execution
    
    status = service.get_graph_status(result)
    assert status == "draft"
    
    history = service.get_execution_history(result)
    assert isinstance(history, list)

@pytest.mark.asyncio
async def test_agent_service(initial_state):
    agent = MockAgent()
    AgentService.register_agent(agent)
    result = await AgentService.execute_agent("mock_agent", initial_state)
    assert result is not None
    
    metadata = AgentService.get_agent_metadata("mock_agent")
    assert metadata is not None
    assert metadata.name == "mock_agent"
