import json
import logging
from typing import Dict, Any, List
import google.generativeai as genai

from app.core.config import settings
from app.modules.swot.schemas import AIGeneratedSWOT
from app.modules.swot.models import SWOTCategory

logger = logging.getLogger(__name__)

SWOT_PROMPT = """
You are a Principal Product Strategist and Market Analyst.
Analyze the following competitor in the context of the startup product idea.

Product Idea:
{project_idea}

Competitor Name: {competitor_name}
Competitor Description: {competitor_description}
Competitor Category: {competitor_category}
Target Market: {competitor_target_market}

Based on this information (and your extensive training data about {competitor_name}), generate a highly detailed, professional SWOT analysis.
Identify Strengths, Weaknesses, Opportunities, and Threats for this competitor.

Minimum: 3 items per category.
Maximum: 10 items per category.

Return EXACTLY the following JSON format. Do NOT use markdown code blocks.

{{
  "strengths": [
    {{
      "category": "STRENGTH",
      "title": "Strong Brand Recognition",
      "description": "Widely known and trusted brand in the industry.",
      "confidence_score": 9.5,
      "reasoning": "They have been a market leader for 10+ years."
    }}
  ],
  "weaknesses": [
    {{
      "category": "WEAKNESS",
      "title": "Complex Onboarding",
      "description": "Requires significant time and resources to implement.",
      "confidence_score": 8.0,
      "reasoning": "Online reviews consistently complain about the steep learning curve."
    }}
  ],
  "opportunities": [
    {{
      "category": "OPPORTUNITY",
      "title": "AI Integration",
      "description": "Adding generative AI could streamline their workflow.",
      "confidence_score": 7.5,
      "reasoning": "The market is shifting towards AI automation."
    }}
  ],
  "threats": [
    {{
      "category": "THREAT",
      "title": "Niche Disruptors",
      "description": "Smaller, agile startups are eating into specific verticals.",
      "confidence_score": 8.5,
      "reasoning": "Their product is too generalized."
    }}
  ]
}}

Ensure all item categories match exactly "STRENGTH", "WEAKNESS", "OPPORTUNITY", or "THREAT".
Score the confidence between 1.0 and 10.0.
"""

class SWOTGeneratorAgent:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.model_name = settings.GEMINI_MODEL
        if self.api_key:
            genai.configure(api_key=self.api_key)
            self.genai = genai
        else:
            self.genai = None

    def _get_mock_response(self) -> Dict[str, Any]:
        return {
            "strengths": [
                {
                    "category": SWOTCategory.STRENGTH,
                    "title": "Strong Mock Brand",
                    "description": "Mock strength description.",
                    "confidence_score": 9.0,
                    "reasoning": "Mock reasoning."
                }
            ],
            "weaknesses": [
                {
                    "category": SWOTCategory.WEAKNESS,
                    "title": "Mock Weakness",
                    "description": "Mock weakness description.",
                    "confidence_score": 8.0,
                    "reasoning": "Mock reasoning."
                }
            ],
            "opportunities": [
                {
                    "category": SWOTCategory.OPPORTUNITY,
                    "title": "Mock Opportunity",
                    "description": "Mock opportunity description.",
                    "confidence_score": 7.5,
                    "reasoning": "Mock reasoning."
                }
            ],
            "threats": [
                {
                    "category": SWOTCategory.THREAT,
                    "title": "Mock Threat",
                    "description": "Mock threat description.",
                    "confidence_score": 8.5,
                    "reasoning": "Mock reasoning."
                }
            ]
        }

    async def generate_swot(self, project_idea: str, competitor_data: Dict[str, Any]) -> AIGeneratedSWOT:
        prompt = SWOT_PROMPT.format(
            project_idea=project_idea,
            competitor_name=competitor_data.get("name", "Unknown"),
            competitor_description=competitor_data.get("description", ""),
            competitor_category=competitor_data.get("category", ""),
            competitor_target_market=competitor_data.get("target_market", "")
        )
        
        if not self.genai or not self.api_key:
            logger.warning("Gemini API key missing, returning mock SWOT data.")
            return AIGeneratedSWOT(**self._get_mock_response())

        try:
            model = self.genai.GenerativeModel(
                model_name=self.model_name,
                generation_config={"response_mime_type": "application/json"}
            )
            response = await model.generate_content_async(prompt)
            result_text = response.text
            if result_text.startswith("```json"):
                result_text = result_text.replace("```json\n", "").replace("```", "").strip()
            
            data = json.loads(result_text)
            
            # Validate output matches schema
            return AIGeneratedSWOT(**data)
        except Exception as e:
            logger.error(f"Gemini AI error in SWOT generation: {str(e)}")
            raise e
