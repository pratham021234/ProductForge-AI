import json
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

from app.core.ai import GeminiProvider

# -- Pydantic Models for Output Validation -- #

class RecommendedService(BaseModel):
    category: str = Field(description="e.g., Frontend Hosting, Backend Hosting, Database, Cache, Object Storage, CDN")
    service: str = Field(description="The actual recommended service name, e.g., 'AWS ECS Fargate', 'Vercel'")
    reasoning: str = Field(description="Why this specific service was chosen for this profile")

class DeploymentStep(BaseModel):
    step: int = Field(description="Step number")
    title: str = Field(description="Short title")
    description: str = Field(description="Detailed explanation")

class SecurityRecommendation(BaseModel):
    feature: str = Field(description="e.g., 'Private Subnets', 'WAF', 'Secrets Manager'")
    reasoning: str = Field(description="Why it is recommended")

class InfrastructureProfileRecommendation(BaseModel):
    profile: str = Field(description="'small', 'growth', or 'enterprise'")
    fit_score: int = Field(description="Score out of 100 based on how well this profile fits the raw requirements")
    estimated_monthly_min: int = Field(description="Estimated min cost in USD")
    estimated_monthly_max: int = Field(description="Estimated max cost in USD")
    services: List[RecommendedService] = Field(description="List of recommended services across categories")
    deployment_plan: List[DeploymentStep] = Field(description="Step by step deployment sequence")
    security_recommendations: List[SecurityRecommendation] = Field(description="List of security measures")
    scalability_strategy: List[Dict[str, str]] = Field(description="List of dicts with 'stage' and 'description'")
    disaster_recovery: Dict[str, str] = Field(description="Dict with 'backup_strategy', 'rpo' (string time), 'rto' (string time)")
    architecture_diagram: str = Field(description="A valid Mermaid 'flowchart TD' string representing the infrastructure.")

# -- Agent -- #

class Module6ArchitectureInfrastructureAgent:
    def __init__(self):
        self.ai = GeminiProvider()
        
    def generate_profile(self, profile: str, project_data: dict, mvp_features: List[dict], tech_stack: Optional[dict], system_spec: Optional[dict]) -> InfrastructureProfileRecommendation:
        """
        Generates an Infrastructure Recommendation for a specific profile (small, growth, enterprise) using Gemini.
        """
        system_prompt = f"""You are a Principal Cloud Architect and DevOps Engineer.
Your job is to generate a comprehensive, valid, and fully-featured Infrastructure Recommendation for a SaaS product.
You are specifically designing the '{profile}' deployment profile.

Profile Guidelines:
- 'small': Optimize for low cost, fast deployment, low operational complexity. Use PaaS where possible.
- 'growth': Optimize for scalability, reliability, reasonable cost, production readiness. Introduce Queues, Load Balancers, etc.
- 'enterprise': Optimize for security, high availability, compliance, network isolation (VPC), WAF, Multi-AZ.

General Guidelines:
1. Recommend specific services (e.g., AWS App Runner, Vercel, RDS, ElastiCache, S3, CloudFront).
2. Generate an estimated monthly cost range in USD (integers).
3. Generate a step-by-step deployment plan.
4. Generate security and DR recommendations suitable for this profile scale.
5. In the `architecture_diagram` field, output ONLY a valid Mermaid flowchart (`flowchart TD`) showing the infrastructure layout (Users -> CDN -> Load Balancer -> Backend -> DB, etc).
6. The output MUST perfectly conform to the provided InfrastructureProfileRecommendation JSON schema.
7. Output valid JSON. Do not include markdown formatting like ```json inside strings.
"""

        prompt = f"""
Project Context:
Name: {project_data.get('name', 'Product')}
Description: {project_data.get('description', '')}

MVP Features:
{json.dumps(mvp_features, indent=2)}
"""
        
        if tech_stack:
            prompt += f"\nTech Stack Intent:\n{json.dumps(tech_stack, indent=2)}\n"
            
        if system_spec:
            # We don't want to pass the entire system spec as it could be huge. We'll extract components.
            components = system_spec.get('components', [])
            prompt += f"\nSystem Architecture Components:\n{json.dumps(components, indent=2)}\n"

        prompt += f"\nBased on the data above, design the infrastructure architecture for the '{profile}' profile. Return the structured JSON output."
        
        response = self.ai.generate_structured(
            prompt=prompt,
            system_instruction=system_prompt,
            response_schema=InfrastructureProfileRecommendation
        )
        
        # Ensure mermaid is sanitized
        if response.architecture_diagram.startswith("```mermaid"):
            response.architecture_diagram = response.architecture_diagram.replace("```mermaid\n", "").replace("\n```", "")
            
        return response

module6_architecture_infra_agent = Module6ArchitectureInfrastructureAgent()
