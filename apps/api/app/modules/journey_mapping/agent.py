from typing import Dict, Any, List
import json
import logging
from app.services.gemini_provider import GeminiProvider
from app.modules.journey_mapping.schemas import UserJourneyMapCreate

logger = logging.getLogger(__name__)

class JourneyMappingAgent:
    def __init__(self):
        self.llm = GeminiProvider()

    def _build_prompt(self, project_data: Dict[str, Any], personas_data: List[Dict[str, Any]], icp_data: Dict[str, Any], jtbd_data: Dict[str, Any]) -> str:
        prompt = f"""
You are an expert Product Designer, AI Architect, and UX Researcher.
Your task is to generate a highly detailed User Journey Map for a product.

# Project Context
Name: {project_data.get('name')}
Description: {project_data.get('description')}
Industry: {project_data.get('industry')}
Country: {project_data.get('country')}

# Personas
{json.dumps(personas_data, indent=2)}

# Ideal Customer Profile (ICP)
{json.dumps(icp_data, indent=2)}

# Jobs To Be Done (JTBD)
{json.dumps(jtbd_data, indent=2)}

# Instructions
Generate a comprehensive customer lifecycle journey map including the following stages:
Awareness, Research, Evaluation, Purchase, Onboarding, Usage, Retention, Advocacy.

You MUST output valid JSON ONLY matching the exact schema below. No markdown, no introductory text, no explanations.

{{
  "title": "Comprehensive User Journey Map",
  "summary": {{
    "top_friction_points": ["Point 1", "Point 2", "Point 3"],
    "biggest_opportunities": ["Opp 1", "Opp 2", "Opp 3"],
    "highest_drop_off_risk_stage": "Evaluation",
    "strongest_retention_opportunity": "Automated workflows"
  }},
  "stages": [
    {{
      "stage_name": "Awareness",
      "position": 1,
      "goals": ["Goal 1", "Goal 2"],
      "actions": ["Action 1", "Action 2"],
      "pain_points": ["Pain point 1", "Pain point 2"],
      "opportunities": ["Opportunity 1", "Opportunity 2"],
      "emotional_state": {{ "state": "Curious", "score": 7 }},
      "friction_score": 3.5
    }}
    // Add all 8 stages exactly like this
  ],
  "recommendations": [
    {{
      "category": "Retention",
      "recommendation": "Implement automated check-ins",
      "priority": 9
    }}
  ]
}}

Generate rich, highly specific content tailored to the provided project context.
"""
        return prompt

    async def generate_journey_map(
        self, project_data: Dict[str, Any], personas_data: List[Dict[str, Any]], icp_data: Dict[str, Any], jtbd_data: Dict[str, Any]
    ) -> UserJourneyMapCreate:
        prompt = self._build_prompt(project_data, personas_data, icp_data, jtbd_data)
        
        try:
            response_text = await self.llm.generate(prompt)
            # Clean up response if it has markdown ticks
            if response_text.startswith("```json"):
                response_text = response_text[7:-3]
            elif response_text.startswith("```"):
                response_text = response_text[3:-3]
            
            parsed_data = json.loads(response_text)
            
            return UserJourneyMapCreate(**parsed_data)
        except Exception as e:
            logger.error(f"Failed to generate Journey Map: {e}")
            raise Exception("Failed to generate Journey Map. Please try again.")

journey_mapping_agent = JourneyMappingAgent()
