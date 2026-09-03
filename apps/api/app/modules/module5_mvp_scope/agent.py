import json
import logging
from typing import Dict, Any, List
from app.services.gemini_provider import GeminiProvider
from app.modules.module5_mvp_scope.schemas import AgentScopeOutput

logger = logging.getLogger(__name__)

class Module5MVPScopeAgent:
    def __init__(self):
        self.llm = GeminiProvider()

    def _build_prompt(self, context_data: Dict[str, Any], priorities: List[Dict[str, Any]]) -> str:
        prompt = f"""
You are a Principal Product Manager determining the final MVP Scope for a new product.

# Project Context
{json.dumps(context_data, indent=2)}

# Prioritized Features
{json.dumps(priorities, indent=2)}

# Objective
Analyze the prioritized features and categorize them into three buckets for the MVP:
1. build_now: Essential features required for MVP launch. Do NOT put all features here.
2. build_later: Important features that can wait for V2.
3. avoid: Low value or distracting features.

Consider: Customer Value, Business Value, Development Effort, Competitive Necessity, and Time-to-Market Impact.

# Output Format
Return the output STRICTLY as a JSON object matching this schema exactly:
{{
  "build_now": [
    {{
      "feature": "string",
      "reason": "string (Why is this critical for MVP?)",
      "score": 92
    }}
  ],
  "build_later": [
    {{
      "feature": "string",
      "reason": "string",
      "score": 68
    }}
  ],
  "avoid": [
    {{
      "feature": "string",
      "reason": "string",
      "score": 22
    }}
  ],
  "summary": "string (A 2-3 sentence executive summary of the MVP strategy)"
}}
"""
        return prompt

    async def generate_scope(self, context_data: Dict[str, Any], priorities: List[Dict[str, Any]]) -> AgentScopeOutput:
        prompt = self._build_prompt(context_data, priorities)
        
        try:
            response_text = await self.llm.generate(prompt)
            if response_text.startswith("```json"):
                response_text = response_text[7:-3]
            elif response_text.startswith("```"):
                response_text = response_text[3:-3]
            
            parsed_data = json.loads(response_text.strip())
            return AgentScopeOutput(**parsed_data)
        except Exception as e:
            logger.error(f"MVP Scope Agent failed: {e}")
            raise Exception("Failed to generate MVP scope via AI.")

module5_mvp_scope_agent = Module5MVPScopeAgent()
