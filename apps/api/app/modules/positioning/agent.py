import json
import logging
from typing import Dict, Any, List
import google.generativeai as genai

from app.core.config import settings
from app.modules.positioning.schemas import AIPositioningData

logger = logging.getLogger(__name__)

POSITIONING_PROMPT = """
You are a Principal Product Strategist and Product Marketing Manager.
Your task is to generate a comprehensive Competitive Positioning Strategy for a startup idea.

Startup Idea:
{project_idea}

Competitors Landscape Summary:
{competitors_summary}

Market Gaps Identified:
{market_gaps}

Based on this intelligence, generate a production-ready strategic positioning report.
You must return the output EXACTLY in the following JSON format. Do not use markdown wrappers.

{{
  "positioning_statement": "Unlike [Competitors], our platform focuses on [Unique Benefit] specifically designed for [Target Audience].",
  "unique_value_proposition": "Clear UVP here.",
  "executive_summary": "A 2-3 paragraph strategic summary of the market and our positioning.",
  "strategic_recommendations": "A paragraph outlining strategic go-to-market moves based on gaps.",
  "advantages": [
    {{
      "title": "Cost Advantage",
      "description": "Lower total cost of ownership.",
      "score": 8.5
    }}
  ],
  "differentiators": [
    {{
      "title": "Built for Real Estate",
      "description": "Specific workflows for this niche.",
      "importance_score": 9.2
    }}
  ],
  "market_positions": [
    {{
      "position_category": "Vertical SaaS",
      "description": "Targeting a specific industry niche.",
      "confidence_score": 8.0
    }}
  ],
  "moats": [
    {{
      "moat_type": "Data Moat",
      "description": "Proprietary industry datasets.",
      "strength_score": 7.5
    }}
  ]
}}

Generate 3-5 items for advantages, differentiators, market_positions, and moats.
All scores must be floats between 1.0 and 10.0.
"""

class PositioningAgent:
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
            "positioning_statement": "Mock Positioning Statement",
            "unique_value_proposition": "Mock UVP",
            "executive_summary": "Mock Exec Summary",
            "strategic_recommendations": "Mock Recommendations",
            "advantages": [{"title": "Mock Advantage", "description": "Mock", "score": 9.0}],
            "differentiators": [{"title": "Mock Differentiator", "description": "Mock", "importance_score": 8.5}],
            "market_positions": [{"position_category": "Mock Position", "description": "Mock", "confidence_score": 8.0}],
            "moats": [{"moat_type": "Mock Moat", "description": "Mock", "strength_score": 7.5}]
        }

    async def generate_positioning(self, project_idea: str, competitors_summary: str, market_gaps: str) -> AIPositioningData:
        prompt = POSITIONING_PROMPT.format(
            project_idea=project_idea,
            competitors_summary=competitors_summary,
            market_gaps=market_gaps
        )
        
        if not self.genai or not self.api_key:
            logger.warning("Gemini API key missing, returning mock Positioning data.")
            return AIPositioningData(**self._get_mock_response())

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
            return AIPositioningData(**data)
        except Exception as e:
            logger.error(f"Gemini AI error in Positioning generation: {str(e)}")
            raise e
