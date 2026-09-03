from typing import Dict, Any, List
import json
import logging
from app.services.gemini_provider import GeminiProvider
from app.modules.jtbd.schemas import JTBDReportCreate

logger = logging.getLogger(__name__)

class JTBDAgent:
    def __init__(self):
        self.llm = GeminiProvider()

    def _build_prompt(self, project_data: Dict[str, Any], personas_data: List[Dict[str, Any]], icp_data: Dict[str, Any]) -> str:
        prompt = f"""
You are an expert Product Strategist and UX Research Lead.
Your task is to generate a comprehensive Jobs To Be Done (JTBD) report for a project.

# Project Context
Name: {project_data.get('name')}
Description: {project_data.get('description')}
Industry: {project_data.get('industry')}
Country: {project_data.get('country')}

# Personas
{json.dumps(personas_data, indent=2)}

# Ideal Customer Profile (ICP)
{json.dumps(icp_data, indent=2)}

# Instructions
Based on the provided context, generate a detailed JTBD report.
You MUST output valid JSON ONLY matching the following structure. No markdown, no free-form text.

{{
  "functional_jobs": [
    {{"job": "string", "importance_score": 8, "impact_score": 7, "relevance_score": 9}}
  ],
  "emotional_jobs": [
    {{"job": "string", "importance_score": 8, "impact_score": 7, "relevance_score": 9}}
  ],
  "social_jobs": [
    {{"job": "string", "importance_score": 8, "impact_score": 7, "relevance_score": 9}}
  ],
  "pain_points": [
    {{"point": "string", "severity": 8}}
  ],
  "desired_outcomes": [
    {{"outcome": "string", "priority": 8}}
  ],
  "alternatives": [
    {{"name": "string", "shortcoming": "string"}}
  ],
  "opportunities": [
    {{"insight": "string", "potential": "High"}}
  ],
  "recommendations": [
    {{"action": "string", "impact": "High"}}
  ],
  "summary": "string"
}}

Generate 5-10 items for each array.
"""
        return prompt

    async def generate_jtbd_report(self, project_data: Dict[str, Any], personas_data: List[Dict[str, Any]], icp_data: Dict[str, Any]) -> JTBDReportCreate:
        prompt = self._build_prompt(project_data, personas_data, icp_data)
        
        try:
            response_text = await self.llm.generate(prompt)
            # Clean up response if it has markdown ticks
            if response_text.startswith("```json"):
                response_text = response_text[7:-3]
            elif response_text.startswith("```"):
                response_text = response_text[3:-3]
            
            parsed_data = json.loads(response_text)
            
            return JTBDReportCreate(**parsed_data)
        except Exception as e:
            logger.error(f"Failed to generate JTBD report: {e}")
            raise Exception("Failed to generate JTBD report. Please try again.")

jtbd_agent = JTBDAgent()
