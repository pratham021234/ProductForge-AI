import json
import logging
from typing import Dict, Any, List
from app.services.gemini_provider import GeminiProvider
from app.modules.mvp_scope.schemas import AgentScopeOutput

logger = logging.getLogger(__name__)

class MVPScopeAgent:
    def __init__(self):
        self.llm = GeminiProvider()

    def _build_prompt(self, project_data: Dict[str, Any], features: List[Dict[str, Any]]) -> str:
        prompt = f"""
You are an expert Startup Founder, Principal Product Architect, and VP of Engineering.
Your task is to analyze a list of prioritized features and classify them into an actionable MVP Scope.

# Project Context
Name: {project_data.get('name')}
Description: {project_data.get('description')}

# Prioritized Features
{json.dumps(features, indent=2)}

# Objective
For EVERY feature in the list, you must classify it into exactly one of three categories:
- "Build Now": Core to the MVP, high RICE/ICE score, "Must Have", low-to-medium complexity.
- "Build Later": Valuable but not essential for launch, "Should Have", high effort.
- "Don't Build": Low scores, extreme complexity, or "Won't Have" features.

Also, provide a strategic "reason" explaining why it belongs there.

# Global MVP Insights
After classifying all features, provide a high-level summary of the overall MVP scope. Provide:
1. `estimated_duration_weeks` (int): A realistic estimate of how long the "Build Now" scope will take.
2. `recommended_team_size` (int): How many engineers are recommended.
3. `complexity_warning` (str): A warning if the scope is too large, or confirmation if it looks good.

# Output Format
Return the output as strict JSON exactly matching this schema:
{{
  "feature_decisions": [
    {{
      "feature_id": "uuid-string-from-input",
      "decision": "Build Now",
      "reason": "Core workflow necessary for user adoption."
    }}
  ],
  "insights": {{
    "estimated_duration_weeks": 8,
    "recommended_team_size": 3,
    "complexity_warning": "Your MVP is focused and achievable."
  }}
}}
"""
        return prompt

    async def generate_scope(self, project_data: Dict[str, Any], features: List[Dict[str, Any]]) -> AgentScopeOutput:
        prompt = self._build_prompt(project_data, features)
        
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

mvp_scope_agent = MVPScopeAgent()
