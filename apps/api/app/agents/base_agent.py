from abc import ABC
import logging
import time
from typing import Any, Optional
from pydantic import ValidationError

from app.agents.state.project_state import ProjectState
from app.agents.schemas.agent_schema import AgentMetadata
from app.agents.exceptions import AgentExecutionException, StateValidationException

logger = logging.getLogger(__name__)

class BaseAgent(ABC):
    """
    Abstract base class for all ProductForge AI agents.
    Provides common interface, validation, logging, and retry configurations.
    """

    def __init__(self, name: Optional[str] = None, description: Optional[str] = None):
        if name is not None or description is not None:
            self.metadata = AgentMetadata(name=str(name or "Agent"), description=str(description or ""))
        else:
            self.metadata = self.get_metadata()
        self.logger = logging.getLogger(f"agent.{self.metadata.name}")

    def get_metadata(self) -> AgentMetadata:
        """Returns the metadata configuration for this agent."""
        return AgentMetadata(name="Agent", description="Base Agent")

    async def execute(self, state: ProjectState) -> ProjectState:
        """
        The core logic of the agent. 
        Takes the current state, performs operations, and returns the updated state.
        """
        if hasattr(self, "_execute"):
            return await self._execute(state)
        return state

    def validate_input(self, state: ProjectState) -> None:
        """
        Validates the state before execution. 
        Can be overridden by child classes to enforce specific dependencies.
        """
        if not state.metadata or not state.idea:
            raise StateValidationException("project_id and idea are strictly required.", invalid_fields=["project_id", "idea"])

    def validate_output(self, state: ProjectState) -> None:
        """
        Validates the state after execution.
        Can be overridden to ensure the agent populated the necessary fields.
        """
        pass

    async def run(self, state: ProjectState) -> ProjectState:
        """
        Wrapper around execute that handles validation, logging, and retries.
        This is what the graph nodes should actually call.
        """
        start_time = time.time()
        self.logger.info(f"Starting execution for agent: {self.metadata.name}")
        
        try:
            self.validate_input(state)
        except StateValidationException as e:
            self.logger.error(f"Input validation failed: {str(e)}")
            if hasattr(state, "errors") and isinstance(state.errors, list):
                state.errors.append(f"{self.metadata.name} Input Validation Error: {str(e)}")
            if hasattr(state, "error_messages") and isinstance(state.error_messages, list):
                state.error_messages.append(f"{self.metadata.name} Input Validation Error: {str(e)}")
            state.workflow_status = "failed"
            raise AgentExecutionException(f"Input validation failed: {str(e)}", agent_name=self.metadata.name, original_error=e)
            
        retries_left = getattr(self.metadata, "retries", 0)
        while retries_left >= 0:
            try:
                state = await self.execute(state)
                self.validate_output(state)
                
                duration = time.time() - start_time
                self.logger.info(f"Agent {self.metadata.name} completed successfully in {duration:.2f}s")
                return state
                
            except Exception as e:
                retries_left -= 1
                self.logger.warning(f"Agent {self.metadata.name} execution failed. Retries left: {retries_left}. Error: {str(e)}")
                if retries_left < 0:
                    self.logger.error(f"Agent {self.metadata.name} completely failed after retries.")
                    raise AgentExecutionException(f"Agent failed after retries: {str(e)}", agent_name=self.metadata.name, original_error=e)
                time.sleep(1)
                
        return state
