import json
import logging
from typing import Dict, Any, List
from app.services.gemini_provider import GeminiProvider
from app.modules.prd.schemas import AgentPRDOutput

logger = logging.getLogger(__name__)

class PRDAgent:
    def __init__(self):
        self.llm = GeminiProvider()

    def _build_prompt(self, context_data: Dict[str, Any]) -> str:
        prompt = f"""
You are a Principal Product Manager at a top-tier tech company (like Stripe, Notion, or Linear).
Your task is to write a comprehensive, professional Product Requirements Document (PRD).

I am providing you with structured intelligence gathered from the product strategy phase.

# Project Intelligence Context
{json.dumps(context_data, indent=2)}

# Objective
You must generate a complete PRD divided into 18 distinct sections. Each section must be professional, highly detailed, and formatted as a structured object so the UI can render it.

# Required Sections (and what they must include):
1. Executive Summary: Product Overview, Vision, Opportunity, Business Context
2. Problem Statement: Existing Problem, Why Problem Matters, Impact on Users, Impact on Business
3. Target Audience: ICP, Primary Persona, Secondary Persona, Customer Segments
4. Goals & Objectives: Business Goals, User Goals, Product Goals
5. Success Metrics: North Star Metric, Adoption, Engagement, Revenue, Retention
6. Product Vision: Positioning, Value Proposition, Long-Term Vision
7. User Personas: Name, Demographics, Pain Points, Goals, Behaviors, Needs
8. Jobs To Be Done: Functional, Emotional, Social jobs. Use statement format.
9. User Journey: Awareness, Consideration, Adoption, Retention.
10. Feature Requirements: For every core feature list Description, Business Value, User Value, Priority.
11. MVP Scope: Must Have, Should Have, Could Have, Won't Have.
12. User Stories: Generate multiple stories per feature ("As a... I want to... So that...").
13. Acceptance Criteria: Measurable criteria using Gherkin style (Given, When, Then).
14. Non Functional Requirements: Performance, Scalability, Reliability, Security, Accessibility.
15. Technical Requirements: Frontend, Backend, DB, APIs, Infrastructure.
16. Risks & Assumptions: Product, Market, Technical Risks.
17. Release Plan: Breakdown by Version (e.g. 1.0, 1.1, 2.0).
18. Appendix: References, Research Summary, Competitor Summary.

# Output Format
Return the output STRICTLY matching this JSON schema. The `content` field for each section must be a dictionary mapping sub-headings to string arrays (paragraphs or bullet points).

{{
  "title": "PRD: [Project Name]",
  "sections": [
    {{
      "section_name": "Executive Summary",
      "section_order": 1,
      "content": {{
        "Product Overview": ["This product is designed to..."],
        "Vision": ["Our vision is..."]
      }}
    }},
    {{
      "section_name": "Problem Statement",
      "section_order": 2,
      "content": {{
        "Existing Problem": ["Users currently struggle with..."]
      }}
    }}
    // ... continue for all 18 sections
  ]
}}
"""
        return prompt

    async def generate_prd(self, context_data: Dict[str, Any]) -> AgentPRDOutput:
        prompt = self._build_prompt(context_data)
        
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

prd_agent = PRDAgent()
