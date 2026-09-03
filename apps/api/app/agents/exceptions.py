class AgentExecutionException(Exception):
    """Raised when an individual agent fails during execution."""
    def __init__(self, message: str, agent_name: str = None, original_error: Exception = None):
        super().__init__(message)
        self.agent_name = agent_name
        self.original_error = original_error

class GraphExecutionException(Exception):
    """Raised when the overall graph execution encounters a failure."""
    def __init__(self, message: str, node_name: str = None):
        super().__init__(message)
        self.node_name = node_name

class StateValidationException(Exception):
    """Raised when the state is invalid (missing fields, wrong types)."""
    def __init__(self, message: str, invalid_fields: list[str] = None):
        super().__init__(message)
        self.invalid_fields = invalid_fields or []

class StateValidationError(StateValidationException):
    pass

class StatePersistenceError(Exception):
    """Raised when state cannot be saved or loaded from the repository."""
    pass

class StateVersioningError(Exception):
    """Raised when version generation or rollback fails."""
    pass

class StateUpdateError(Exception):
    """Raised when a state update operation fails during merge or tracking."""
    pass

class WorkflowIntegrityError(Exception):
    """Raised when cross-module dependencies are violated (e.g. Roadmap without MVP)."""
    pass

class AgentExecutionError(AgentExecutionException):
    pass
