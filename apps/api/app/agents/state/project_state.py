from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, Dict, Any, List
from app.agents.state.state_models import (
    IdeaState, ValidationState, CompetitorState, PersonaState, 
    MVPState, RoadmapState, ArchitectureState, CostState, 
    PredictionState, MetadataState, ExecutionState
)

class ProjectState(BaseModel):
    """
    The unified root state object for the entire multi-agent workflow.
    No global variables or agent-specific memory should be used.
    Everything flows through here.
    """
    model_config = ConfigDict(extra="allow")

    metadata: MetadataState = Field(default_factory=lambda: MetadataState(project_id=""))
    idea: IdeaState = Field(default_factory=IdeaState)
    execution: ExecutionState = Field(default_factory=ExecutionState)
    
    validation: Optional[ValidationState] = None
    competitors: Optional[CompetitorState] = None
    personas: Optional[PersonaState] = None
    mvp: Optional[MVPState] = None
    roadmap: Optional[RoadmapState] = None
    architecture: Optional[ArchitectureState] = None
    cost: Optional[CostState] = None
    ml_prediction: Optional[PredictionState] = None
    
    # Phase 10.8 Workflow Orchestrator Specifics
    current_step: str = "START"
    workflow_status: str = "PENDING"
    workflow_progress: int = 0
    approval_status: str = "PENDING"
    error_messages: List[str] = Field(default_factory=list)
    errors: List[str] = Field(default_factory=list)
    status: Optional[str] = "draft"
    retry_count: int = 0
    
    # Raw Agent Responses for downstream agents
    validation_data: Optional[Dict[str, Any]] = None
    competitor_data: Optional[Dict[str, Any]] = None
    persona_data: Optional[Dict[str, Any]] = None
    pm_data: Optional[Dict[str, Any]] = None
    roadmap_data: Optional[Dict[str, Any]] = None
    architecture_data: Optional[Dict[str, Any]] = None
    cost_data: Optional[Dict[str, Any]] = None
    ml_data: Optional[Dict[str, Any]] = None
    final_report: Optional[Dict[str, Any]] = None

# Alias for Phase 10.8 requirements
ProductForgeWorkflowState = ProjectState
