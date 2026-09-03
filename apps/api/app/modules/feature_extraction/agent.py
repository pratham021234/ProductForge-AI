import json
import logging
from typing import Dict, Any, List
from app.services.gemini_provider import GeminiProvider
from app.modules.feature_extraction.schemas import FeatureAgentOutput

logger = logging.getLogger(__name__)

class FeatureExtractionAgent:
    def __init__(self):
        self.llm = GeminiProvider()

    def _build_prompt(self, project_data: Dict[str, Any], validation_data: str, competitors_data: str, personas_data: str, jtbd_data: str) -> str:
        prompt = f"""
You are an expert Startup Product Manager and Product Architect.
Your task is to analyze comprehensive customer and market research, and generate high-value, highly specific product feature recommendations.
You must think: "If I were building this startup, what features would create maximum user value and differentiation?"

# Project Context
Name: {project_data.get('name')}
Description: {project_data.get('description')}

# Validation Report (Idea Validation)
{validation_data}

# Competitor Analysis (Weaknesses & Opportunities)
{competitors_data}

# Personas
{personas_data}

# Jobs To Be Done (JTBD)
{jtbd_data}

# Instructions
1. Analyze all research to identify real customer pain points and competitor weaknesses.
2. Generate specific, high-value product features to solve these problems.
3. NEVER generate duplicate features.
4. Provide a reasoning for why this feature is critical based on the research provided.
5. Score each feature from 1-10 on Business Value, User Value, Innovation, and Confidence.
6. You MUST produce AT LEAST:
   - 5 Core Features
   - 3 AI Features
   - 3 Automation Features
   - 2 Growth Features
7. You may also include Analytics and Differentiator features.
8. Output MUST be valid JSON matching the exact schema below. Do not wrap in markdown blocks, just raw JSON.

Schema:
{{
  "core_features": [
    {{
      "name": "Feature Name",
      "description": "Detailed description of the feature and how it works",
      "category": "Core",
      "business_value": 8,
      "user_value": 9,
      "innovation_score": 3,
      "confidence_score": 9,
      "reasoning": "This feature directly solves the primary pain point mentioned in JTBD..."
    }}
  ],
  "ai_features": [],
  "automation_features": [],
  "growth_features": [],
  "analytics_features": [],
  "differentiator_features": []
}}
"""
        return prompt

    async def extract_features(
        self, 
        project_data: Dict[str, Any], 
        validation_data: str, 
        competitors_data: str, 
        personas_data: str, 
        jtbd_data: str
    ) -> FeatureAgentOutput:
        prompt = self._build_prompt(project_data, validation_data, competitors_data, personas_data, jtbd_data)
        
        try:
            response_text = await self.llm.generate(prompt)
            # Basic cleanup in case Gemini returns markdown wrappers
            if response_text.startswith("```json"):
                response_text = response_text[7:-3]
            elif response_text.startswith("```"):
                response_text = response_text[3:-3]
            
            parsed_data = json.loads(response_text.strip())
            return FeatureAgentOutput(**parsed_data)
        except Exception as e:
            logger.error(f"Feature Extraction Agent failed: {e}")
            raise Exception("Failed to generate features from AI. Please try again.")

feature_extraction_agent = FeatureExtractionAgent()
