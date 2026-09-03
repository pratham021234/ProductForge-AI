import json
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

from app.core.ai import GeminiProvider

# -- Pydantic Models for Output Validation -- #

class ArchitectureComponent(BaseModel):
    id: str = Field(description="Unique snake_case ID (e.g., 'nextjs_frontend', 'postgresql_db')")
    name: str = Field(description="Human readable name (e.g., 'Web Application')")
    type: str = Field(description="frontend, backend, database, cache, ai_model, queue, external_service, etc.")
    technology: str = Field(description="e.g., Next.js, FastAPI, PostgreSQL, Redis, Gemini")
    description: str = Field(description="What this component does")
    layer: str = Field(description="Presentation, Application, Data, AI, Infrastructure, etc.")
    responsibilities: List[str] = Field(description="List of responsibilities for this component")

class ArchitectureRelationship(BaseModel):
    source: str = Field(description="ID of the source component")
    target: str = Field(description="ID of the target component")
    protocol: str = Field(description="http, grpc, sql, redis, api, etc.")
    label: str = Field(description="Short label for diagrams (e.g., 'REST API', 'SQL')")
    description: str = Field(description="Explanation of this connection")
    async_flow: bool = Field(description="Is this communication asynchronous?", default=False)

class ArchitectureDataFlowStep(BaseModel):
    step: int = Field(description="Order of the step")
    component_id: str = Field(description="ID of the component at this step")
    action: str = Field(description="What happens here")

class ArchitectureDataFlow(BaseModel):
    name: str = Field(description="Name of the flow (e.g., 'User Login', 'AI Generation')")
    description: str = Field(description="Description of the flow")
    trigger: str = Field(description="What triggers this flow")
    steps: List[ArchitectureDataFlowStep] = Field(description="Sequence of steps")

class ArchitectureDecision(BaseModel):
    decision: str = Field(description="The decision made")
    reason: str = Field(description="Why this decision was made")
    alternative: str = Field(description="An alternative that was considered")
    why_rejected: str = Field(description="Why the alternative was rejected")

class SystemArchitectureSpecification(BaseModel):
    name: str = Field(description="Name of the architecture")
    description: str = Field(description="High-level description")
    components: List[ArchitectureComponent] = Field(description="All system components")
    relationships: List[ArchitectureRelationship] = Field(description="How components connect")
    data_flows: List[ArchitectureDataFlow] = Field(description="Key data flows through the system")
    decisions: List[ArchitectureDecision] = Field(description="Key architectural decisions")
    bottlenecks: List[Dict[str, str]] = Field(description="List of dicts with 'component_id', 'risk', 'recommendation'")
    security: List[Dict[str, str]] = Field(description="List of dicts with 'feature' and 'status' (Implemented/Recommended)")
    mermaid: str = Field(description="A complete valid Mermaid 'flowchart TD' string representing the components and relationships.")


# -- Agent -- #

class Module6ArchitectureSystemAgent:
    def __init__(self):
        self.ai = GeminiProvider()
        
    def generate_system_spec(self, project_data: dict, mvp_features: List[dict], tech_stack: Optional[dict], db_schema: Optional[dict], api_spec: Optional[dict]) -> SystemArchitectureSpecification:
        """
        Generates a System Architecture specification using Gemini.
        """
        system_prompt = """You are a Principal Cloud Architect and System Designer.
Your job is to generate a comprehensive, valid, and fully-featured System Architecture for a SaaS product.

Guidelines:
1. Analyze the provided project data, MVP features, Tech Stack (if available), Database Schema (if available), and API Spec (if available).
2. Define a clean, scalable component architecture. You MUST include frontend, backend, databases, caches, and AI models if relevant.
3. Your component IDs MUST be strictly alphanumeric snake_case (e.g., `nextjs_frontend`, `fastapi_backend`). 
4. In the `mermaid` field, output ONLY a valid Mermaid flowchart. It MUST start with `flowchart TD`.
5. Use the exact component IDs you defined when creating the Mermaid diagram.
6. The output MUST perfectly conform to the provided SystemArchitectureSpecification JSON schema.
7. Be highly specific. Don't just say 'Database', say 'PostgreSQL' and reference the tables it holds based on the DB schema provided.
"""

        prompt = f"""
Project Context:
Name: {project_data.get('name', 'Product')}
Description: {project_data.get('description', '')}

MVP Features:
{json.dumps(mvp_features, indent=2)}
"""
        
        if tech_stack:
            prompt += f"\nTech Stack Recommendations:\n{json.dumps(tech_stack, indent=2)}\n"
            
        if db_schema:
            tables = [t.get('name') for t in db_schema.get('tables', [])]
            prompt += f"\nDatabase Schema Tables Detected:\n{json.dumps(tables, indent=2)}\n"
            
        if api_spec:
            endpoints = []
            for path, methods in api_spec.get('paths', {}).items():
                for method in methods.keys():
                    endpoints.append(f"{method.upper()} {path}")
            prompt += f"\nAPI Endpoints Detected:\n{json.dumps(endpoints, indent=2)}\n"

        prompt += "\nBased on the data above, design the comprehensive system architecture. Return the structured JSON output."
        
        response = self.ai.generate_structured(
            prompt=prompt,
            system_instruction=system_prompt,
            response_schema=SystemArchitectureSpecification
        )
        
        # Ensure mermaid is sanitized just in case it wrapped it in backticks inside the JSON string
        if response.mermaid.startswith("```mermaid"):
            response.mermaid = response.mermaid.replace("```mermaid\n", "").replace("\n```", "")
            
        return response

module6_architecture_system_agent = Module6ArchitectureSystemAgent()
