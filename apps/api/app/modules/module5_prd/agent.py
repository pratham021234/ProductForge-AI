import json
import logging
from typing import Dict, Any, Optional
from app.services.gemini_provider import GeminiProvider
from app.modules.module5_prd.schemas import AgentPRDOutput

logger = logging.getLogger(__name__)

class Module5PRDAgent:
    def __init__(self):
        self.llm = GeminiProvider()

    def _build_prompt(self, context_data: Dict[str, Any], feature_name: str, existing_prd: Optional[str] = None) -> str:
        base_prompt = f"""
You are a Senior Product Manager at a top-tier SaaS company. You are tasked with generating a comprehensive Product Requirement Document (PRD) for a specific feature.

# Project Context
{json.dumps(context_data, indent=2)}

# Feature to Detail
{feature_name}
"""
        if existing_prd:
            base_prompt += f"\n# Existing PRD to Regenerate/Improve\n{existing_prd}\n\nUpdate and improve the PRD based on best practices while maintaining the core intent."

        base_prompt += """
# Objective
Generate a detailed PRD containing the following:
- Purpose (Why does this feature exist?)
- Problem Statement (What specific problem does this solve?)
- Business Value (What is the expected impact?)
- User Stories (5-10 stories in format: "As a [type of user], I want [some goal] so that [some reason]")
- Acceptance Criteria (Measurable, specific criteria)
- Functional Requirements
- Non-Functional Requirements (Performance, security, etc.)
- Success Metrics (KPIs)
- Dependencies
- Risks
- Future Enhancements

# Output Format
Return STRICTLY valid JSON matching the following schema exactly:
{
  "purpose": "string",
  "problem_statement": "string",
  "business_value": "string",
  "user_stories": [
    {
      "title": "string (Short descriptive title)",
      "description": "string (As a user...)",
      "priority": "High | Medium | Low"
    }
  ],
  "acceptance_criteria": ["string", "string"],
  "functional_requirements": ["string", "string"],
  "non_functional_requirements": ["string", "string"],
  "success_metrics": ["string", "string"],
  "dependencies": ["string", "string"],
  "risks": ["string", "string"],
  "future_enhancements": ["string", "string"]
}
"""
        return base_prompt

    async def generate_prd(self, context_data: Dict[str, Any], feature_name: str, existing_prd: Optional[str] = None) -> AgentPRDOutput:
        prompt = self._build_prompt(context_data, feature_name, existing_prd)
        
        try:
            response_text = await self.llm.generate(prompt)
            if response_text.startswith("```json"):
                response_text = response_text[7:-3]
            elif response_text.startswith("```"):
                response_text = response_text[3:-3]
            
            parsed_data = json.loads(response_text.strip())
            return AgentPRDOutput(**parsed_data)
        except Exception as e:
            logger.error(f"PRD Agent failed: {e}")
            raise Exception("Failed to generate PRD via AI.")

module5_prd_agent = Module5PRDAgent()
