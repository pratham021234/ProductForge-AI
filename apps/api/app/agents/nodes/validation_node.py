from app.agents.state.project_state import ProjectState
from app.agents.validation.validation_agent import ValidationAgent

async def validation_node(state: ProjectState) -> ProjectState:
    """
    LangGraph node for the Validation Agent.
    Instantiates the agent and runs it against the current state.
    """
    agent = ValidationAgent()
    return await agent.run(state)
