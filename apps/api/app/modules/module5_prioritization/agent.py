import json
import logging
from typing import Dict, Any, List
from app.services.gemini_provider import GeminiProvider
from app.modules.module5_prioritization.schemas import AgentPrioritizationOutput

logger = logging.getLogger(__name__)

class Module5PrioritizationAgent:
    def __init__(self):
        self.llm = GeminiProvider()

    def _build_prompt(self, context_data: Dict[str, Any], features: List[Dict[str, Any]]) -> str:
        prompt = f"""
You are a Senior Product Manager prioritizing candidate features for an MVP.

# Project Context
{json.dumps(context_data, indent=2)}

# Candidate Features to Score
{json.dumps(features, indent=2)}

# Objective
For each candidate feature, evaluate and generate:
1. RICE metrics (Reach 1-10, Impact 0.25/0.5/1/2/3, Confidence 1-100, Effort 1-10)
2. ICE metrics (Impact 1-10, Confidence 1-10, Ease 1-10)
3. MoSCoW classification (Must Have, Should Have, Could Have, Won't Have)
4. AI Reasoning (1-2 sentences explaining the MoSCoW classification based on the context).

# Output Format
Return the output STRICTLY as a JSON array inside a root object matching this schema:
{{
  "priorities": [
    {{
      "feature_name": "string",
      "rice_reach": 9.0,
      "rice_impact": 3.0,
      "rice_confidence": 85.0,
      "rice_effort": 4.0,
      "ice_impact": 8.0,
      "ice_confidence": 9.0,
      "ice_ease": 7.0,
      "moscow_category": "Must Have",
      "ai_reasoning": "string"
    }}
  ]
}}
"""
        return prompt

    async def prioritize_features(self, context_data: Dict[str, Any], features: List[Dict[str, Any]]) -> AgentPrioritizationOutput:
        prompt = self._build_prompt(context_data, features)
        
        try:
            response_text = await self.llm.generate(prompt)
            if response_text.startswith("```json"):
                response_text = response_text[7:-3]
            elif response_text.startswith("```"):
                response_text = response_text[3:-3]
            
            parsed_data = json.loads(response_text.strip())
            return AgentPrioritizationOutput(**parsed_data)
        except Exception as e:
            logger.error(f"Prioritization Agent failed: {e}")
            raise Exception("Failed to generate prioritization via AI.")

module5_prioritization_agent = Module5PrioritizationAgent()
