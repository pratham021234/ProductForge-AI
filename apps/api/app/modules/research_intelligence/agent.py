import json
import logging
from typing import Dict, Any, List
from app.services.gemini_provider import GeminiProvider
from app.modules.research_intelligence.schemas import ResearchInsightCreate

logger = logging.getLogger(__name__)

class ResearchInsightAgent:
    def __init__(self):
        self.llm = GeminiProvider()

    def _build_prompt(self, project_data: Dict[str, Any], icp_data: Dict[str, Any], personas_data: List[Dict[str, Any]], jtbd_data: Dict[str, Any], journey_data: Dict[str, Any]) -> str:
        prompt = f"""
You are an elite Product Strategy Consultant and Startup Advisor.
Your task is to analyze a comprehensive set of customer research data and synthesize strategic insights for a founder/product team.

# Project Idea
Name: {project_data.get('name')}
Description: {project_data.get('description')}
Industry: {project_data.get('industry')}
Country: {project_data.get('country')}

# Research Data
ICP: {json.dumps(icp_data)}
Personas: {json.dumps(personas_data)}
JTBD: {json.dumps(jtbd_data)}
Journey: {json.dumps(journey_data)}

# Instructions
Analyze all the above research data. Synthesize it into key insights and strategic recommendations.
You MUST output valid JSON ONLY matching the exact schema below. Do not use markdown wrappers, no introductory text.

{{
  "top_pain_point": "The single biggest pain point extracted across all research",
  "biggest_opportunity": "The single biggest opportunity or gap in the market",
  "primary_buyer": "The specific title of the primary buyer",
  "primary_goal": "The overarching goal of the target segment",
  "positioning": "A concise, 1-sentence recommended positioning statement",
  "customer_maturity": "Brief description of their digital/tech maturity",
  "recommendations_json": {{
    "Product": [
      "Product recommendation 1",
      "Product recommendation 2"
    ],
    "Marketing": [
      "Marketing recommendation 1"
    ],
    "MVP": [
      "MVP feature 1"
    ],
    "Risk": [
      "Key risk 1 to mitigate"
    ]
  }}
}}
"""
        return prompt

    async def generate_insights(self, project_data: Dict[str, Any], icp_data: Dict[str, Any], personas_data: List[Dict[str, Any]], jtbd_data: Dict[str, Any], journey_data: Dict[str, Any]) -> ResearchInsightCreate:
        prompt = self._build_prompt(project_data, icp_data, personas_data, jtbd_data, journey_data)
        
        try:
            response_text = await self.llm.generate(prompt)
            if response_text.startswith("```json"):
                response_text = response_text[7:-3]
            elif response_text.startswith("```"):
                response_text = response_text[3:-3]
            
            parsed_data = json.loads(response_text)
            return ResearchInsightCreate(**parsed_data)
        except Exception as e:
            logger.error(f"Failed to generate Research Insights: {e}")
            raise Exception("Failed to generate Research Insights. Please try again.")

research_insight_agent = ResearchInsightAgent()
