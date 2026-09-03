import json
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from app.core.ai import GeminiProvider
from .normalizer import NormalizedArchitecture

class AIReviewFinding(BaseModel):
    category: str = Field(description="'security', 'scalability', 'reliability', 'performance', 'infrastructure', 'ai_safety'")
    severity: str = Field(description="'critical', 'high', 'medium', 'low', 'info'")
    title: str = Field(description="Short descriptive title")
    description: str = Field(description="Detailed explanation")
    impact: str = Field(description="Business or technical impact")
    recommendation: str = Field(description="Remediation steps")
    effort: str = Field(description="'low', 'medium', 'high'")

class AIReviewRecommendation(BaseModel):
    title: str = Field(description="Short title")
    description: str = Field(description="Detailed explanation")
    priority: str = Field(description="'critical', 'high', 'medium', 'low'")
    category: str = Field(description="Category string")
    estimated_effort: str = Field(description="'low', 'medium', 'high'")

class AIReviewOutput(BaseModel):
    summary: str = Field(description="High-level summary of the architecture health")
    confidence: str = Field(description="'low', 'medium', 'high' based on provided information completeness")
    findings: List[AIReviewFinding] = Field(description="List of AI-generated findings")
    top_recommendations: List[AIReviewRecommendation] = Field(description="Ranked top recommendations")
    ai_safety_score: int = Field(description="Score 0-100 for AI Agent Safety")

class AIReviewer:
    def __init__(self):
        self.ai = GeminiProvider()
        
    def review(self, norm: NormalizedArchitecture, project_data: dict) -> AIReviewOutput:
        system_prompt = """You are a Principal Software Architect and Security Auditor.
Your job is to perform a deep-dive review of the provided software architecture.
You must analyze it for Scalability, Security, Reliability, Performance, and specifically AI Safety.

Guidelines:
1. Identify architectural risks that a simple rule-engine would miss (e.g., poor separation of concerns, AI prompt injection risks, unbounded LLM agent loops).
2. Output your findings and recommendations in the strict JSON schema provided.
3. Keep findings actionable and proportional to a startup scale (do not blindly recommend Kubernetes or Kafka for an MVP).
4. Provide a realistic `ai_safety_score` (0-100) based on how the architecture handles AI integrations.
5. Do not output markdown code blocks formatting the JSON.
"""

        prompt = f"""
Project Context:
Name: {project_data.get('name', 'Product')}
Description: {project_data.get('description', '')}

Architecture Context:
Tech Stack: {json.dumps(norm.stack, indent=2)[:2000]}
System Arch: {json.dumps(norm.system_spec, indent=2)[:2000]}
"""

        response = self.ai.generate_structured(
            prompt=prompt,
            system_instruction=system_prompt,
            response_schema=AIReviewOutput
        )
        return response
