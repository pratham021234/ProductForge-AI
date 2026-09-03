from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field, ConfigDict

class SharedContext(BaseModel):
    """Shared memory layer for intermediate outputs, execution metadata, and timestamps."""
    model_config = ConfigDict(extra='allow')
    
    execution_history: List[Dict[str, Any]] = Field(default_factory=list)
    timestamps: Dict[str, str] = Field(default_factory=dict)
    intermediate_outputs: Dict[str, Any] = Field(default_factory=dict)
    
    def update_context(self, key: str, value: Any) -> None:
        self.intermediate_outputs[key] = value

    def get_context(self, key: str, default: Any = None) -> Any:
        return self.intermediate_outputs.get(key, default)

    def add_history(self, node: str, status: str, duration_ms: float = 0.0) -> None:
        import datetime
        self.execution_history.append({
            "node": node,
            "status": status,
            "duration_ms": duration_ms,
            "timestamp": datetime.datetime.utcnow().isoformat()
        })


class ProjectForgeState(BaseModel):
    """Centralized state model for the ProductForge LangGraph workflow."""
    
    # Core inputs
    project_id: str
    idea: str
    industry: Optional[str] = None
    country: Optional[str] = None
    segment: Optional[str] = None
    
    # Module outputs
    validation: Optional[Dict[str, Any]] = None
    competitors: Optional[Dict[str, Any]] = None
    personas: Optional[Dict[str, Any]] = None
    mvp: Optional[Dict[str, Any]] = None
    roadmap: Optional[Dict[str, Any]] = None
    architecture: Optional[Dict[str, Any]] = None
    cost_estimation: Optional[Dict[str, Any]] = None
    success_prediction: Optional[Dict[str, Any]] = None
    report: Optional[Dict[str, Any]] = None
    
    # Execution Tracking
    current_node: str = "start"
    workflow_status: str = "pending" # pending, running, completed, failed
    errors: List[str] = Field(default_factory=list)
    
    # Shared memory context across nodes
    metadata: SharedContext = Field(default_factory=SharedContext)
