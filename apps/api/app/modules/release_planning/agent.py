import json
import logging
from typing import Dict, Any, List
from app.services.gemini_provider import GeminiProvider
from app.modules.release_planning.schemas import AgentReleasePlanOutput

logger = logging.getLogger(__name__)

class ReleasePlanningAgent:
    def __init__(self):
        self.llm = GeminiProvider()

    def _build_prompt(self, project_data: Dict[str, Any], structured_features: Dict[str, List[Dict[str, Any]]]) -> str:
        prompt = f"""
You are an expert Agile Product Manager and Engineering Manager.
Your task is to take pre-bucketed features and generate a detailed Release Plan.

# Project Context
Name: {project_data.get('name')}
Description: {project_data.get('description')}

# Pre-Bucketed Features
I have already used deterministic rules to bucket features into Target Versions based on priority, MoSCoW, and complexity.
Data:
{json.dumps(structured_features, indent=2)}

# Objective
For each version bucket provided, you must:
1. Define the Release Goal/Name.
2. Generate Sprints (2-week iterations) and allocate the features logically within those sprints.
3. Generate Milestones (e.g., "Internal Testing", "Beta Launch").

# Constraints
- You MUST include EVERY feature ID that was passed in the input buckets. Do not drop features.
- Ensure dependencies make logical sense (e.g., don't put "Reporting" in Sprint 1 if "Database Setup" is in Sprint 2).

# Output Format
Return the output strictly matching this JSON schema:
{{
  "releases": [
    {{
      "version": "1.0",
      "name": "The MVP Launch",
      "goal": "Establish core functionality to acquire first 100 users.",
      "feature_ids": ["uuid-1", "uuid-2"], // All features in this version
      "sprints": [
        {{
          "sprint_number": 1,
          "title": "Foundation & Auth",
          "objective": "Build the core system architecture and user authentication.",
          "duration_weeks": 2
        }}
      ],
      "milestones": [
        {{
          "title": "Internal Alpha",
          "description": "Ready for team testing."
        }}
      ]
    }}
  ]
}}
"""
        return prompt

    async def generate_release_plan(self, project_data: Dict[str, Any], structured_features: Dict[str, List[Dict[str, Any]]]) -> AgentReleasePlanOutput:
        prompt = self._build_prompt(project_data, structured_features)
        
        try:
            response_text = await self.llm.generate(prompt)
            if response_text.startswith("```json"):
                response_text = response_text[7:-3]
            elif response_text.startswith("```"):
                response_text = response_text[3:-3]
            
            parsed_data = json.loads(response_text.strip())
            return AgentReleasePlanOutput(**parsed_data)
        except Exception as e:
            logger.error(f"Release Planning Agent failed: {e}")
            raise Exception("Failed to generate Release Plan via AI.")

release_planning_agent = ReleasePlanningAgent()
