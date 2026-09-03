from typing import Optional, Dict, Any
from datetime import datetime
from app.agents.state.project_state import ProjectState
from app.agents.state.constants import WorkflowStatus
from app.agents.exceptions import AgentExecutionError
import logging

logger = logging.getLogger(__name__)

class ExecutionTracker:
    """
    Monitors and logs individual agent executions into the ProjectState execution tracker.
    """

    @staticmethod
    def start_workflow(state: ProjectState) -> None:
        state.metadata.status = WorkflowStatus.RUNNING
        state.execution.workflow_started_at = datetime.utcnow()
        logger.info(f"Workflow started for project {state.metadata.project_id}")

    @staticmethod
    def end_workflow(state: ProjectState, status: WorkflowStatus) -> None:
        state.metadata.status = status
        state.execution.workflow_completed_at = datetime.utcnow()
        
        if state.execution.workflow_started_at:
            delta = state.execution.workflow_completed_at - state.execution.workflow_started_at
            state.execution.total_execution_time = delta.total_seconds()
            
        logger.info(f"Workflow ended for project {state.metadata.project_id} with status {status}")

    @staticmethod
    def log_agent_start(state: ProjectState, agent_name: str) -> None:
        state.execution.current_agent = agent_name
        if agent_name in state.execution.pending_agents:
            state.execution.pending_agents.remove(agent_name)
            
        log_entry = {
            "agent_name": agent_name,
            "status": "started",
            "timestamp": datetime.utcnow().isoformat()
        }
        state.execution.agent_logs.append(log_entry)
        logger.info(f"Agent {agent_name} started.")

    @staticmethod
    def log_agent_success(state: ProjectState, agent_name: str, duration: float, tokens_used: Optional[int] = None) -> None:
        state.execution.current_agent = None
        if agent_name not in state.execution.completed_agents:
            state.execution.completed_agents.append(agent_name)
            
        log_entry = {
            "agent_name": agent_name,
            "status": "completed",
            "duration_seconds": duration,
            "tokens_used": tokens_used,
            "timestamp": datetime.utcnow().isoformat()
        }
        state.execution.agent_logs.append(log_entry)
        logger.info(f"Agent {agent_name} completed in {duration}s")

    @staticmethod
    def log_agent_failure(state: ProjectState, agent_name: str, error_message: str) -> None:
        state.execution.current_agent = None
        if agent_name not in state.execution.failed_agents:
            state.execution.failed_agents.append(agent_name)
            
        state.execution.last_error = error_message
        
        log_entry = {
            "agent_name": agent_name,
            "status": "failed",
            "error": error_message,
            "timestamp": datetime.utcnow().isoformat()
        }
        state.execution.agent_logs.append(log_entry)
        logger.error(f"Agent {agent_name} failed: {error_message}")
