import json
import logging
from typing import Dict, Any, List
import google.generativeai as genai

from app.core.config import settings

logger = logging.getLogger(__name__)

PERSONA_GENERATION_PROMPT = """
You are a Senior Customer Research Analyst and Product Strategist with deep expertise in B2B and B2C markets.

Your task is to generate three highly specific, realistic customer personas for the following startup idea.
These personas will be used to drive MVP prioritization, feature development, and go-to-market strategy.

Startup Context:
- Idea: {idea}
- Industry: {industry}
- Country: {country}
- Target Segment: {target_segment}

Generate exactly THREE personas in this order:
1. primary - The person who experiences the core problem most acutely and will be the daily user
2. secondary - A person who interacts with the product or benefits from it, but is not the primary user
3. decision_maker - The person who controls the purchasing or adoption decision (do NOT default to CEO/Founder unless truly warranted by the context)

CRITICAL RULES:
- Make personas SPECIFIC to the idea, industry, country, and target segment. Do NOT produce generic profiles.
- Pain points must relate directly to problems the product could solve.
- Goals must reflect what the persona actually wants to achieve in their role.
- Motivations explain WHY they would adopt this product.
- Challenges explain the realistic obstacles to adoption.
- Preferred tools should be tools this persona actually uses TODAY in their context.
- Names should feel natural and appropriate for the country context.
- Age ranges must be appropriate for the role (e.g., "30-40", "35-50").
- Generate 4-6 goals, 4-6 pain points, 3-5 challenges, 3-5 motivations, 3-6 preferred tools per persona.
- The summary should be 2-4 sentences explaining who this person is, their primary problem, and why the product matters to them.

Return EXACTLY this JSON structure. Do NOT use markdown code blocks. No extra fields.

{{
  "personas": [
    {{
      "persona_type": "primary",
      "name": "string",
      "role": "string",
      "age_range": "string (e.g. 30-40)",
      "summary": "string (2-4 sentences)",
      "goals": ["string", "string"],
      "pain_points": ["string", "string"],
      "challenges": ["string", "string"],
      "motivations": ["string", "string"],
      "preferred_tools": ["string", "string"]
    }},
    {{
      "persona_type": "secondary",
      "name": "string",
      "role": "string",
      "age_range": "string",
      "summary": "string",
      "goals": ["string"],
      "pain_points": ["string"],
      "challenges": ["string"],
      "motivations": ["string"],
      "preferred_tools": ["string"]
    }},
    {{
      "persona_type": "decision_maker",
      "name": "string",
      "role": "string",
      "age_range": "string",
      "summary": "string",
      "goals": ["string"],
      "pain_points": ["string"],
      "challenges": ["string"],
      "motivations": ["string"],
      "preferred_tools": ["string"]
    }}
  ]
}}
"""

VALID_PERSONA_TYPES = {"primary", "secondary", "decision_maker"}


class AIPersonaOutput:
    """Simple data container for a single AI-generated persona."""
    def __init__(self, data: Dict[str, Any]):
        self.persona_type: str = data["persona_type"]
        self.name: str = data.get("name", "")
        self.role: str = data.get("role", "")
        self.age_range: str = data.get("age_range", "")
        self.summary: str = data.get("summary", "")
        self.goals: List[str] = data.get("goals", [])
        self.pain_points: List[str] = data.get("pain_points", [])
        self.challenges: List[str] = data.get("challenges", [])
        self.motivations: List[str] = data.get("motivations", [])
        self.preferred_tools: List[str] = data.get("preferred_tools", [])


def _get_mock_personas() -> List[AIPersonaOutput]:
    return [
        AIPersonaOutput({
            "persona_type": "primary",
            "name": "Rahul Mehta",
            "role": "Primary User",
            "age_range": "30-40",
            "summary": "A hands-on professional who experiences the core problem daily. They are looking for a focused solution that saves time and reduces manual effort.",
            "goals": ["Improve efficiency", "Reduce manual work", "Grow revenue", "Stay organized"],
            "pain_points": ["Too much manual data entry", "No central tool for tracking", "Missed follow-ups", "Scattered information"],
            "challenges": ["Limited budget", "Low time for learning new tools", "Resistance to change"],
            "motivations": ["Save time", "Increase sales", "Look professional"],
            "preferred_tools": ["Spreadsheets", "Email", "WhatsApp"]
        }),
        AIPersonaOutput({
            "persona_type": "secondary",
            "name": "Priya Sharma",
            "role": "Secondary User / Team Member",
            "age_range": "25-35",
            "summary": "A team member who interacts with the product indirectly. They benefit from improved coordination and shared visibility.",
            "goals": ["Collaborate effectively", "Access shared data", "Support the primary user"],
            "pain_points": ["Lack of visibility into team activities", "Duplicated work", "Poor communication"],
            "challenges": ["Learning new tools", "Getting buy-in from management"],
            "motivations": ["Reduce repetitive tasks", "Better team collaboration"],
            "preferred_tools": ["Email", "Slack", "Google Sheets"]
        }),
        AIPersonaOutput({
            "persona_type": "decision_maker",
            "name": "Vikram Patel",
            "role": "Business Owner / Decision Maker",
            "age_range": "40-55",
            "summary": "The person who controls the purchasing decision. They evaluate tools based on ROI, ease of adoption, and business impact.",
            "goals": ["Grow the business", "Control costs", "Improve team output", "Make data-driven decisions"],
            "pain_points": ["Unclear ROI from existing tools", "High implementation costs", "Team adoption failures"],
            "challenges": ["Budget approval process", "Convincing the team", "Risk of disruption"],
            "motivations": ["Competitive advantage", "Cost savings", "Scalability"],
            "preferred_tools": ["Email", "Financial dashboards", "Existing CRM"]
        }),
    ]


class PersonaGeneratorAgent:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.model_name = settings.GEMINI_MODEL
        if self.api_key:
            genai.configure(api_key=self.api_key)
            self.genai = genai
        else:
            self.genai = None

    def _validate_ai_output(self, data: Dict[str, Any]) -> List[AIPersonaOutput]:
        """Validate AI response structure and return typed persona list."""
        personas_data = data.get("personas")
        if not isinstance(personas_data, list):
            raise ValueError("AI response missing 'personas' array")

        if len(personas_data) != 3:
            raise ValueError(f"Expected exactly 3 personas, got {len(personas_data)}")

        personas = []
        seen_types = set()

        for p in personas_data:
            ptype = p.get("persona_type")
            if ptype not in VALID_PERSONA_TYPES:
                raise ValueError(f"Invalid persona_type: {ptype}")
            if ptype in seen_types:
                raise ValueError(f"Duplicate persona_type: {ptype}")
            seen_types.add(ptype)

            if not p.get("name", "").strip():
                raise ValueError(f"Persona '{ptype}' has empty name")
            if not p.get("role", "").strip():
                raise ValueError(f"Persona '{ptype}' has empty role")
            if not p.get("goals"):
                raise ValueError(f"Persona '{ptype}' has no goals")
            if not p.get("pain_points"):
                raise ValueError(f"Persona '{ptype}' has no pain_points")

            personas.append(AIPersonaOutput(p))

        missing = VALID_PERSONA_TYPES - seen_types
        if missing:
            raise ValueError(f"Missing persona types: {missing}")

        return personas

    async def generate_personas(
        self,
        idea: str,
        industry: str,
        country: str,
        target_segment: str,
    ) -> List[AIPersonaOutput]:
        prompt = PERSONA_GENERATION_PROMPT.format(
            idea=idea or "Not specified",
            industry=industry or "Not specified",
            country=country or "Not specified",
            target_segment=target_segment or "Not specified",
        )

        if not self.genai or not self.api_key:
            logger.warning("Gemini API key missing — returning mock persona data.")
            return _get_mock_personas()

        # First attempt
        try:
            result = await self._call_gemini(prompt)
            return self._validate_ai_output(result)
        except (ValueError, KeyError) as validation_err:
            logger.warning(f"Persona validation failed on first attempt: {validation_err}. Retrying...")

        # Retry once
        try:
            result = await self._call_gemini(prompt)
            return self._validate_ai_output(result)
        except Exception as retry_err:
            logger.error(f"Persona generation failed after retry: {retry_err}")
            raise

    async def _call_gemini(self, prompt: str) -> Dict[str, Any]:
        model = self.genai.GenerativeModel(
            model_name=self.model_name,
            generation_config={"response_mime_type": "application/json"},
        )
        response = await model.generate_content_async(prompt)
        result_text = response.text
        if result_text.startswith("```json"):
            result_text = result_text.replace("```json\n", "").replace("```", "").strip()
        return json.loads(result_text)


persona_generator_agent = PersonaGeneratorAgent()