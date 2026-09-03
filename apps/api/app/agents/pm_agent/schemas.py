from typing import Dict, Any, List
from typing_extensions import TypedDict

class PMAgentState(TypedDict):
    """LangGraph State for the PM Agent"""
    project_id: str
    
    # Inputs
    validation_data: Dict[str, Any]
    competitor_data: Dict[str, Any]
    persona_data: Dict[str, Any]
    
    # Outputs
    features: List[Dict[str, Any]]
    strategy: Dict[str, Any]
    recommendations: List[Dict[str, Any]]
    
    status: str
