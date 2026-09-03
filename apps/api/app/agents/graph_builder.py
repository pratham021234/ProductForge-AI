import logging
from typing import Any, Callable, Dict, Literal
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import MemorySaver
from app.agents.state.project_state import ProjectState

logger = logging.getLogger(__name__)

class GraphBuilder:
    """
    Wrapper around LangGraph's StateGraph to build and compile the workflow.
    """
    def __init__(self):
        self.workflow = StateGraph(ProjectState)
        self.nodes = []
        self.checkpointer = MemorySaver()

    def get_workflow(self) -> StateGraph:
        return self.workflow

    def add_node(self, name: str, action: Callable[[ProjectState], ProjectState]) -> None:
        """Adds a node to the workflow."""
        self.workflow.add_node(name, action)
        self.nodes.append(name)
        logger.debug(f"Added node: {name}")

    def add_edge(self, source: str, target: str) -> None:
        """Adds a standard directional edge between two nodes."""
        src = START if source.upper() == "START" else source
        tgt = END if target.upper() == "END" else target
        self.workflow.add_edge(src, tgt)
        logger.debug(f"Added edge: {source} -> {target}")

    def add_conditional_edge(self, source: str, condition: Callable[[ProjectState], str], route_map: Dict[str, str]) -> None:
        """Adds a conditional branching route."""
        src = START if source.upper() == "START" else source
        
        mapped_routes = {
            k: (END if v.upper() == "END" else v)
            for k, v in route_map.items()
        }
        
        self.workflow.add_conditional_edges(
            src,
            condition,
            mapped_routes
        )
        logger.debug(f"Added conditional edge from {source} with routes: {route_map}")

    def build(self):
        """Finalizes and compiles the graph."""
        return self.compile()

    def compile(self) -> Any:
        """Compiles the LangGraph StateGraph into a runnable app."""
        logger.info("Compiling LangGraph workflow with checkpoints and approval gates.")
        
        interrupt_nodes = [
            node for node in ["validation_approval", "mvp_approval", "architecture_approval"]
            if node in self.nodes or node in getattr(self.workflow, "nodes", {})
        ]
        
        if interrupt_nodes:
            return self.workflow.compile(
                checkpointer=self.checkpointer,
                interrupt_before=interrupt_nodes
            )
        return self.workflow.compile(checkpointer=self.checkpointer)
