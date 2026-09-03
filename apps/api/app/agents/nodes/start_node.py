from app.agents.base_agent import BaseAgent
from app.agents.schemas.agent_schema import AgentMetadata
from app.agents.state.project_state import ProjectState

class StartAgent(BaseAgent):
    def get_metadata(self) -> AgentMetadata:
        return AgentMetadata(name="start_node", description="Initializes the workflow.")

    async def execute(self, state: ProjectState) -> ProjectState:
        self.logger.info("Workflow Started.")
        return state
