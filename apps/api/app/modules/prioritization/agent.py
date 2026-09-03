import json
import logging
from typing import Dict, Any
from app.services.gemini_provider import GeminiProvider
from app.modules.prioritization.schemas import PrioritizationAgentOutput

logger = logging.getLogger(__name__)

class PrioritizationAgent:
    def __init__(self):
        self.llm = GeminiProvider()

    def _build_prompt(self, feature_data: Dict[str, Any], context_data: str) -> str:
        prompt = f"""
You are an expert Startup Product Manager and Agile Coach.
Your task is to evaluate a single feature candidate and score it using RICE and ICE framework dimensions.

# Startup Context
{context_data}

# Feature to Evaluate
Name: {feature_data.get('title')}
Description: {feature_data.get('description', 'No description')}
Priority Hint: {feature_data.get('priority', 'medium')}
Effort Hint: {feature_data.get('estimated_effort', 'm')}

# Scoring Dimensions (1-10 Scale)
Evaluate the feature and assign a score from 1 to 10 for each dimension:

1. Reach (1-10): How many users will this affect? (10 = all users daily, 1 = tiny segment rarely)
2. Impact (1-10): How much does this move the needle on core metrics? (10 = massive impact, 1 = barely noticeable)
3. Confidence (1-10): How confident are we that this will work based on research? (10 = proven need, 1 = wild guess)
4. Effort (1-10): How complex is this to build? (10 = extremely difficult/months, 1 = trivial/hours)
5. Ease (1-10): The inverse of effort. How easy is this? (10 = trivial/hours, 1 = extremely difficult)

# MoSCoW Classification
Assign the feature to exactly one of the following categories:
- "Must Have" (Critical for launch)
- "Should Have" (Important but not critical)
- "Could Have" (Nice to have)
- "Won't Have" (Out of scope for now)

# Output Requirements
Return the results in strict JSON format matching exactly this schema:
{{
    "reach_score": 8,
    "impact_score": 9,
    "confidence_score": 7,
    "effort_score": 4,
    "ease_score": 7,
    "moscow_category": "Must Have",
    "reasoning": "Brief explanation of why you assigned these scores..."
}}
"""
        return prompt

    async def evaluate_feature(self, feature_data: Dict[str, Any], context_data: str) -> PrioritizationAgentOutput:
        prompt = self._build_prompt(feature_data, context_data)
        
        try:
            response_text = await self.llm.generate(prompt)
            if response_text.startswith("```json"):
                response_text = response_text[7:-3]
            elif response_text.startswith("```"):
                response_text = response_text[3:-3]
            
            parsed_data = json.loads(response_text.strip())
            
            # Basic validation of MoSCoW
            valid_moscow = ["Must Have", "Should Have", "Could Have", "Won't Have"]
            if parsed_data.get("moscow_category") not in valid_moscow:
                parsed_data["moscow_category"] = "Could Have"
                
            return PrioritizationAgentOutput(**parsed_data)
        except Exception as e:
            logger.error(f"Prioritization Agent failed for feature {feature_data.get('title')}: {e}")
            # Fallback values if LLM fails
            return PrioritizationAgentOutput(
                reach_score=5, impact_score=5, confidence_score=5, 
                effort_score=5, ease_score=5, 
                moscow_category="Could Have", reasoning="Failed to generate AI evaluation."
            )

prioritization_agent = PrioritizationAgent()
