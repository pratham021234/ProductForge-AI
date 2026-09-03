import asyncio
from app.agents.base_agent import BaseAgent
from app.agents.state.project_state import ProjectState
from app.agents.state.state_models import ValidationState, CompetitorState, PersonaState
from app.agents.schemas.agent_schema import AgentMetadata

class DummyValidationAgent(BaseAgent):
    def get_metadata(self) -> AgentMetadata:
        return AgentMetadata(
            name="dummy_validation",
            description="A dummy validation agent for testing the graph foundation."
        )

    async def execute(self, state: ProjectState) -> ProjectState:
        self.logger.info("Executing Dummy Validation Logic...")
        await asyncio.sleep(0.1) # Simulate work
        state.validation = ValidationState(is_valid=True, score=85)
        return state

class DummyCompetitorAgent(BaseAgent):
    def get_metadata(self) -> AgentMetadata:
        return AgentMetadata(
            name="dummy_competitor",
            description="A dummy competitor agent for testing the graph foundation."
        )

    async def execute(self, state: ProjectState) -> ProjectState:
        self.logger.info("Executing Dummy Competitor Logic...")
        await asyncio.sleep(0.1)
        state.competitors = CompetitorState(recommended_strategy="dummy_strategy")
        return state

class DummyPersonaAgent(BaseAgent):
    def get_metadata(self) -> AgentMetadata:
        return AgentMetadata(
            name="dummy_persona",
            description="A dummy persona agent for testing the graph foundation."
        )

    async def execute(self, state: ProjectState) -> ProjectState:
        self.logger.info("Executing Dummy Persona Logic...")
        await asyncio.sleep(0.1)
        state.personas = PersonaState(personas=[{"name": "Dummy"}])
        return state
