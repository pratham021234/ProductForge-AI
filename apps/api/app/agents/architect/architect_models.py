from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class TechStack(BaseModel):
    frontend: str = Field(..., description="Recommended frontend tech")
    backend: str = Field(..., description="Recommended backend tech")
    database: str = Field(..., description="Recommended primary database")
    caching: str = Field(..., description="Recommended caching layer")
    vector_db: str = Field(..., description="Recommended vector database")
    authentication: str = Field(..., description="Recommended auth provider/method")
    deployment: str = Field(..., description="Recommended deployment strategy")
    observability: str = Field(..., description="Recommended monitoring/observability tools")
    reasoning: str = Field(..., description="Explanation of why this stack was chosen")

class Entity(BaseModel):
    name: str = Field(..., description="Table or entity name")
    columns: List[str] = Field(..., description="Key columns including PK/FKs")
    description: str = Field(..., description="Purpose of this entity")

class DatabaseDesign(BaseModel):
    entities: List[Entity]
    schema_suggestions: str = Field(..., description="General suggestions (indexes, constraints)")

class ApiEndpoint(BaseModel):
    method: str = Field(..., description="HTTP Method (GET, POST, etc)")
    path: str = Field(..., description="API Path (e.g., /users)")
    description: str = Field(..., description="Endpoint description")
    request_schema: Optional[str] = Field(None, description="Expected request payload overview")
    response_schema: Optional[str] = Field(None, description="Expected response overview")

class Infrastructure(BaseModel):
    development_environment: str = Field(..., description="Local dev environment setup")
    production_environment: str = Field(..., description="Prod hosting and networking")
    scaling_recommendations: str = Field(..., description="How to scale this system")
    security_recommendations: str = Field(..., description="Security best practices")
    disaster_recovery: str = Field(..., description="DR and backup notes")
    cost_optimization: str = Field(..., description="Ways to keep costs low initially")

class ArchitectureResultSchema(BaseModel):
    tech_stack: TechStack
    database_design: DatabaseDesign
    er_diagram: str = Field(..., description="Mermaid.js erDiagram code block")
    api_design: List[ApiEndpoint]
    system_architecture_diagram: str = Field(..., description="Mermaid.js graph TD code block")
    infrastructure: Infrastructure
    engineering_recommendations: List[str]
