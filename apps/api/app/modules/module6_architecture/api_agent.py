import json
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

from app.core.ai import GeminiProvider

# -- Pydantic Models for Output Validation -- #

class ApiParameter(BaseModel):
    name: str = Field(description="Parameter name")
    in_: str = Field(alias="in", description="Query, path, header, or cookie", default="query")
    required: bool = Field(default=False)
    schema_: Dict[str, Any] = Field(alias="schema", description="Schema dict, e.g. {'type': 'string'}", default_factory=dict)
    description: str = Field(default="")
    example: Any = Field(default=None)
    
class ApiResponseSchema(BaseModel):
    description: str = Field(default="")
    content: Optional[Dict[str, Any]] = Field(description="JSON schema for response. Usually {'application/json': {'schema': {...}}}", default=None)

class ApiRequestBody(BaseModel):
    required: bool = Field(default=True)
    content: Dict[str, Any] = Field(description="Content schema, usually {'application/json': {'schema': {...}}}")

class ApiEndpoint(BaseModel):
    method: str = Field(description="GET, POST, PUT, PATCH, DELETE")
    path: str = Field(description="RESTful path, e.g. /api/v1/users/{id}")
    operationId: str = Field(description="Unique snake_case operation ID")
    tags: List[str] = Field(description="Tags for grouping, e.g. ['Users']")
    summary: str = Field(description="Short summary")
    description: str = Field(description="Detailed description")
    security: Optional[List[Dict[str, Any]]] = Field(description="e.g. [{'bearerAuth': []}]", default=None)
    parameters: List[ApiParameter] = Field(default_factory=list)
    requestBody: Optional[ApiRequestBody] = Field(default=None)
    responses: Dict[str, ApiResponseSchema] = Field(description="Map of status codes to response schemas, e.g. '200': ApiResponseSchema")

class ApiSpecification(BaseModel):
    openapi: str = Field(default="3.1.0")
    info: Dict[str, Any] = Field(description="Title, version, description", default_factory=lambda: {"title": "API", "version": "1.0.0"})
    servers: List[Dict[str, Any]] = Field(default_factory=list)
    paths: Dict[str, Dict[str, ApiEndpoint]] = Field(description="Map of path -> method -> Endpoint")
    components: Dict[str, Any] = Field(description="Reusable schemas, securitySchemes", default_factory=dict)

# -- Agent -- #

class Module6ArchitectureApiAgent:
    def __init__(self):
        self.ai = GeminiProvider()
        
    def generate_api_spec(self, project_data: dict, mvp_features: List[dict], db_schema: dict) -> ApiSpecification:
        """
        Generates an OpenAPI 3.1.0 specification using Gemini based on MVP features and DB schema.
        """
        system_prompt = """You are a Senior API Architect and OpenAPI Specialist.
Your job is to generate a comprehensive, valid, and fully-featured OpenAPI 3.1.0 specification for the product.

Guidelines:
1. Provide RESTful endpoints for the resources discovered in the Database Schema.
2. Ensure endpoints align perfectly with the required MVP Features.
3. Include standard CRUD where it makes sense, but also business-logic endpoints if requested by the MVP.
4. Paths must use standard /api/v1 prefix (e.g. /api/v1/users).
5. Responses MUST include HTTP status codes as strings (e.g., "200", "404").
6. The output MUST perfectly conform to the provided ApiSpecification JSON schema.
7. Include 'securitySchemes' in components (e.g., bearerAuth) and reference them in protected endpoints.
8. Use correct OpenAPI 'components' for reusable schemas if you want, or inline them.
"""

        prompt = f"""
Project Context:
Name: {project_data.get('name', 'Product')}
Description: {project_data.get('description', '')}

MVP Features (Build Now):
{json.dumps(mvp_features, indent=2)}

Database Schema:
{json.dumps(db_schema, indent=2)}

Based on the MVP features and the exact structure of the Database Schema provided above, generate the complete OpenAPI 3.1 specification. Ensure your operation IDs are snake_case.
"""
        
        response = self.ai.generate_structured(
            prompt=prompt,
            system_instruction=system_prompt,
            response_schema=ApiSpecification
        )
        
        return response

module6_architecture_api_agent = Module6ArchitectureApiAgent()
