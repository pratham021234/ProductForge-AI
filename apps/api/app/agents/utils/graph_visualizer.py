from typing import Any

class GraphVisualizer:
    """Utility to visualize the LangGraph execution flow."""

    @staticmethod
    def generate_mermaid(graph: Any) -> str:
        """
        Generates a Mermaid diagram representing the graph structure.
        Assumes `graph` is a compiled LangGraph app which has a .get_graph() method.
        """
        try:
            return graph.get_graph().draw_mermaid()
        except Exception as e:
            return f"Failed to generate Mermaid diagram: {str(e)}"

    @staticmethod
    def generate_png(graph: Any, output_path: str) -> None:
        """Generates a PNG image of the graph."""
        try:
            png_data = graph.get_graph().draw_mermaid_png()
            with open(output_path, "wb") as f:
                f.write(png_data)
        except Exception as e:
            print(f"Failed to generate PNG: {str(e)}")

    @staticmethod
    def generate_workflow_summary(graph: Any) -> str:
        """Generates a simple text representation of the workflow."""
        try:
            nodes = list(graph.get_graph().nodes.keys())
            return "\n↓\n".join(nodes)
        except Exception as e:
            return f"Failed to generate summary: {str(e)}"
