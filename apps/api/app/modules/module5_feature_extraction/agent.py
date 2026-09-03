import json
import logging
from typing import Dict, Any
from app.services.gemini_provider import GeminiProvider
from app.modules.module5_feature_extraction.schemas import AgentFeatureCollection

logger = logging.getLogger(__name__)

class Module5FeatureExtractionAgent:
    def __init__(self):
        self.llm = GeminiProvider()

    def _build_prompt(self, context_data: Dict[str, Any]) -> str:
        prompt = f"""
You are a Senior Product Manager.
Your task is to analyze the provided research context (Validation, Competitors, Personas, JTBD, Journey) 
and generate a comprehensive list of 20 to 50 candidate product features.

# Project Context
{json.dumps(context_data, indent=2)}

# Objective
1. Identify recurring pain points, unmet needs, and workflow bottlenecks.
2. Generate candidate features that directly solve these problems.
3. Keep feature names concise (e.g., "Lead Management", "AI Follow-Ups").
4. Deduplicate any similar concepts.
5. Provide evidence for why the feature is needed.

# Output Format
Return the output STRICTLY as a JSON array inside a root object matching this schema:
{{
  "features": [
    {{
      "name": "string",
      "description": "string",
      "problem_solved": "string",
      "target_persona": "string",
      "category": "string",
      "source_evidence": {{
        "source": ["Persona Pain Point", "Competitor Gap"]
      }}
    }}
  ]
}}
"""
        return prompt

    async def extract_features(self, context_data: Dict[str, Any]) -> AgentFeatureCollection:
        prompt = self._build_prompt(context_data)
        
        try:
            response_text = await self.llm.generate(prompt)
            if response_text.startswith("```json"):
                response_text = response_text[7:-3]
            elif response_text.startswith("```"):
                response_text = response_text[3:-3]
            
            parsed_data = json.loads(response_text.strip())
            return AgentFeatureCollection(**parsed_data)
        except Exception as e:
            logger.error(f"Feature Extraction Agent failed: {e}")
            raise Exception("Failed to generate features via AI.")

module5_feature_agent = Module5FeatureExtractionAgent()
