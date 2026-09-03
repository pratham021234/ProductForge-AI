from app.agents.graph_builder import GraphBuilder
from app.agents.nodes.start_node import StartAgent
from app.agents.nodes.input_node import input_node
from app.agents.nodes.validation_node import validation_node
from app.agents.nodes.competitor_node import competitor_node
from app.agents.nodes.persona_node import persona_node
from app.agents.nodes.pm_node import pm_node
from app.agents.nodes.roadmap_node import roadmap_node
from app.agents.nodes.architect_node import architect_node
from app.agents.nodes.cost_node import cost_node
from app.agents.nodes.ml_node import ml_node
from app.agents.nodes.report_node import report_aggregator_node
from app.agents.nodes.approval_nodes import validation_approval_node, mvp_approval_node, architecture_approval_node
from app.agents.registry import AgentRegistry
from langgraph.graph import END

def create_graph():
    """
    Assembles and compiles the foundational LangGraph workflow.
    """
    builder = GraphBuilder()
    workflow = builder.get_workflow()
    
    # Add Nodes
    workflow.add_node("input", input_node)
    workflow.add_node("validation", validation_node)
    workflow.add_node("validation_approval", validation_approval_node)
    workflow.add_node("competitor", competitor_node)
    workflow.add_node("persona", persona_node)
    workflow.add_node("pm", pm_node)
    workflow.add_node("mvp_approval", mvp_approval_node)
    workflow.add_node("roadmap", roadmap_node)
    workflow.add_node("architect", architect_node)
    workflow.add_node("architecture_approval", architecture_approval_node)
    workflow.add_node("cost", cost_node)
    workflow.add_node("ml", ml_node)
    workflow.add_node("report", report_aggregator_node)

    # Approval condition router
    def check_approval(state):
        status = state.get("approval_status", "PENDING") if isinstance(state, dict) else getattr(state, "approval_status", "PENDING")
        if status == "REJECT":
            return "END"
        elif status == "REGENERATE":
            return "REGENERATE"
        return "APPROVE"

    workflow.set_entry_point("input")
    workflow.add_edge("input", "validation")
    workflow.add_edge("validation", "validation_approval")
    
    # Conditional logic for Validation Approval
    workflow.add_conditional_edges(
        "validation_approval",
        check_approval,
        {
            "APPROVE": "competitor",
            "REJECT": END,
            "REGENERATE": "validation"
        }
    )
    
    workflow.add_edge("competitor", "persona")
    workflow.add_edge("persona", "pm")
    workflow.add_edge("pm", "mvp_approval")
    
    # Conditional logic for MVP Approval
    workflow.add_conditional_edges(
        "mvp_approval",
        check_approval,
        {
            "APPROVE": "roadmap",
            "REJECT": END,
            "REGENERATE": "pm"
        }
    )
    
    workflow.add_edge("roadmap", "architect")
    workflow.add_edge("architect", "architecture_approval")
    
    # Conditional logic for Architecture Approval
    workflow.add_conditional_edges(
        "architecture_approval",
        check_approval,
        {
            "APPROVE": "cost",
            "REJECT": END,
            "REGENERATE": "architect"
        }
    )
    
    workflow.add_edge("cost", "ml")
    workflow.add_edge("ml", "report")
    workflow.add_edge("report", END)
    
    return builder.build()
