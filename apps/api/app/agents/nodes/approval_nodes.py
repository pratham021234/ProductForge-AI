import logging
from app.agents.state.project_state import ProductForgeWorkflowState

logger = logging.getLogger(__name__)

async def validation_approval_node(state: ProductForgeWorkflowState) -> ProductForgeWorkflowState:
    logger.info("--- ENTERING VALIDATION APPROVAL CHECKPOINT ---")
    
    # LangGraph interrupt_before will pause the graph *before* this node executes.
    # When resumed, this node executes. We can check the state's approval_status.
    
    status = state.get("approval_status", "PENDING") if isinstance(state, dict) else getattr(state, "approval_status", "PENDING")
    
    if status == "REJECT":
        logger.warning("Workflow rejected at Validation phase.")
        if isinstance(state, dict):
            state["workflow_status"] = "REJECTED"
        else:
            state.workflow_status = "REJECTED"
    
    elif status == "REGENERATE":
        logger.info("Regeneration requested at Validation phase.")
        # Logic to route back would require conditional edges based on state
        
    return state

async def mvp_approval_node(state: ProductForgeWorkflowState) -> ProductForgeWorkflowState:
    logger.info("--- ENTERING MVP APPROVAL CHECKPOINT ---")
    status = state.get("approval_status", "PENDING") if isinstance(state, dict) else getattr(state, "approval_status", "PENDING")
    
    if status == "REJECT":
        logger.warning("Workflow rejected at MVP phase.")
        if isinstance(state, dict):
            state["workflow_status"] = "REJECTED"
        else:
            state.workflow_status = "REJECTED"
            
    return state

async def architecture_approval_node(state: ProductForgeWorkflowState) -> ProductForgeWorkflowState:
    logger.info("--- ENTERING ARCHITECTURE APPROVAL CHECKPOINT ---")
    status = state.get("approval_status", "PENDING") if isinstance(state, dict) else getattr(state, "approval_status", "PENDING")
    
    if status == "REJECT":
        logger.warning("Workflow rejected at Architecture phase.")
        if isinstance(state, dict):
            state["workflow_status"] = "REJECTED"
        else:
            state.workflow_status = "REJECTED"
            
    return state
