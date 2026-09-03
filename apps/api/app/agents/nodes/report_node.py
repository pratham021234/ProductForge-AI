import logging
from app.agents.state.project_state import ProductForgeWorkflowState

logger = logging.getLogger(__name__)

async def report_aggregator_node(state: ProductForgeWorkflowState) -> ProductForgeWorkflowState:
    logger.info("--- ENTERING REPORT AGGREGATOR NODE ---")
    
    if isinstance(state, dict):
        state["current_step"] = "FINAL_REPORT"
        state["workflow_progress"] = 95
        
        report = {
            "Executive Summary": state.get("validation_data", {}).get("executive_summary", "N/A"),
            "Market Analysis": state.get("competitor_data", {}),
            "Customer Research": state.get("persona_data", {}),
            "MVP Strategy": state.get("pm_data", {}),
            "Product Roadmap": state.get("roadmap_data", {}),
            "Technical Architecture": state.get("architecture_data", {}),
            "Cost Analysis": state.get("cost_data", {}),
            "Success Prediction": state.get("ml_data", {})
        }
        
        state["final_report"] = report
        state["workflow_status"] = "COMPLETED"
        state["workflow_progress"] = 100
    else:
        state.current_step = "FINAL_REPORT"
        state.workflow_progress = 95
        
        report = {
            "Executive Summary": getattr(state, "validation_data", {}).get("executive_summary", "N/A"),
            "Market Analysis": getattr(state, "competitor_data", {}),
            "Customer Research": getattr(state, "persona_data", {}),
            "MVP Strategy": getattr(state, "pm_data", {}),
            "Product Roadmap": getattr(state, "roadmap_data", {}),
            "Technical Architecture": getattr(state, "architecture_data", {}),
            "Cost Analysis": getattr(state, "cost_data", {}),
            "Success Prediction": getattr(state, "ml_data", {})
        }
        
        # We inject final_report into state, but pydantic might not like it.
        # We can just store it in pm_data or a new attribute if needed, but it's returned anyway.
        if not hasattr(state, "final_report"):
            state.final_report = report
        else:
            state.final_report = report
            
        state.workflow_status = "COMPLETED"
        state.workflow_progress = 100

    logger.info("--- EXITING REPORT AGGREGATOR NODE ---")
    return state
