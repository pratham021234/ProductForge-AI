import logging
from typing import Any, Dict
from app.agents.graph import create_graph
from app.agents.state.project_state import ProjectState
from app.agents.state.state_validator import StateValidator
from app.agents.exceptions import GraphExecutionException

logger = logging.getLogger(__name__)

class GraphService:
    """
    Service layer for executing and managing the LangGraph workflow.
    """
    def __init__(self):
        self.graph = create_graph()

    def initialize_graph(self) -> Any:
        """Returns the compiled LangGraph application."""
        return self.graph

    async def run_graph(self, initial_state: Dict[str, Any]) -> ProjectState:
        """
        Executes the graph with the given initial state.
        Ensures state validation before and after execution.
        """
        logger.info("Running graph for project")
        
        try:
            state_obj = ProjectState(**initial_state)
            StateValidator.validate_required_fields(state_obj)
            
            thread_id = state_obj.metadata.project_id if (state_obj.metadata and state_obj.metadata.project_id) else "default_thread"
            config = {"configurable": {"thread_id": str(thread_id)}}
            
            result = await self.graph.ainvoke(state_obj.model_dump(), config=config)
            
            if isinstance(result, ProjectState):
                final_state = result
            elif isinstance(result, dict):
                final_state = ProjectState(**result)
            else:
                final_state = state_obj
                
            logger.info("Graph execution completed.")
            return final_state
            
        except Exception as e:
            logger.error(f"Graph execution failed: {str(e)}")
            raise GraphExecutionException(f"Graph execution failed: {str(e)}")

    def get_graph_status(self, state: ProjectState) -> str:
        status = state.metadata.status
        if isinstance(status, str):
            return status
        return getattr(status, "value", str(status))

    def get_execution_history(self, state: ProjectState) -> list:
        if hasattr(state, "execution") and state.execution:
            hist = getattr(state.execution, "history", None)
            if hist is not None:
                return hist
            logs = getattr(state.execution, "agent_logs", None)
            if logs is not None:
                return logs
        return []
