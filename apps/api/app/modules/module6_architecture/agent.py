import json
import logging
from typing import Dict, Any
from app.services.gemini_provider import GeminiProvider

logger = logging.getLogger(__name__)

class Module6ArchitectureStackAgent:
    def __init__(self):
        self.llm = GeminiProvider()

    def _build_prompt(self, context_data: Dict[str, Any]) -> str:
        prompt = f"""
You are a Principal Software Architect.
Your task is to analyze the provided project requirements and recommend an optimal technology stack.

# Project Context
{json.dumps(context_data, indent=2)}

# Objective
1. Recommend the best Frontend, Backend, Database, Cache, Storage, AI, and Vector Database technologies.
2. Provide explicit reasoning for EACH recommendation based on the project's industry, scale, budget, and team size.
3. Provide meaningful alternatives.
4. If a component (like Cache, AI, or Vector Database) is unnecessary for the given scale/budget/requirements, recommend "None" or "Not required" and explain why.
5. Determine the overall Architecture Style (e.g., "Modular Monolith", "Microservices", "Serverless").
6. Determine the best Deployment strategy (e.g., "Vercel + Render", "AWS ECS", "Heroku").
7. Output a confidence score (float between 0 and 1).

# Constraints
- Be highly aware of the budget and team size. Do not recommend Kubernetes for a 2-person team with a $5k budget.
- Only recommend a Vector Database if the project requires embeddings, semantic search, or RAG.

# Output Format
Return the output STRICTLY as a JSON object matching this schema:
{{
  "summary": "string (1-2 sentences summarizing the overall architecture)",
  "frontend": {{
    "technology": "string",
    "reason": "string",
    "alternatives": ["string"]
  }},
  "backend": {{
    "technology": "string",
    "reason": "string",
    "alternatives": ["string"]
  }},
  "database": {{
    "technology": "string",
    "reason": "string",
    "alternatives": ["string"]
  }},
  "cache": {{
    "technology": "string",
    "reason": "string",
    "alternatives": ["string"]
  }},
  "storage": {{
    "technology": "string",
    "reason": "string",
    "alternatives": ["string"]
  }},
  "ai": {{
    "technology": "string",
    "reason": "string",
    "alternatives": ["string"]
  }},
  "vector_database": {{
    "technology": "string",
    "reason": "string",
    "alternatives": ["string"]
  }},
  "architecture_style": "string",
  "deployment": "string",
  "confidence_score": 0.0
}}
"""
        return prompt

    async def generate_stack(self, context_data: Dict[str, Any]) -> dict:
        prompt = self._build_prompt(context_data)
        
        try:
            response_text = await self.llm.generate(prompt)
            if response_text.startswith("```json"):
                response_text = response_text[7:-3]
            elif response_text.startswith("```"):
                response_text = response_text[3:-3]
            
            parsed_data = json.loads(response_text.strip())
            return parsed_data
        except Exception as e:
            logger.error(f"Stack Recommendation Agent failed: {e}")
            raise Exception("Failed to generate tech stack via AI.")

module6_architecture_stack_agent = Module6ArchitectureStackAgent()
