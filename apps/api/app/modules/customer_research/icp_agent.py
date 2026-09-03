import json
import logging
from typing import Dict, Any
import google.generativeai as genai

from app.core.config import settings
from app.modules.customer_research.schemas import CustomerICPBase

logger = logging.getLogger(__name__)

ICP_GENERATION_PROMPT = """
You are a Senior Product Marketing Manager and B2B SaaS Strategy Expert.

Your task is to generate a comprehensive Ideal Customer Profile (ICP) for the following startup idea.
The ICP represents the most valuable, highest-intent customer segment that the startup should target first.

Startup Context:
- Idea: {idea}
- Industry: {industry}
- Country: {country}
- Target Segment: {target_segment}

Generate a highly specific, realistic ICP. Do NOT produce generic responses.
Ensure numerical values (budgets, sizes, adoption scores) make sense for the context.

Return EXACTLY this JSON structure. Do NOT use markdown code blocks. No extra fields.

{{
  "industry": "string (e.g. Real Estate)",
  "customer_segment": "string (e.g. Small Real Estate Agencies)",
  "company_size": "string (e.g. 1-20 Employees)",
  "revenue_range": "string",
  "geography": "string",
  "buyer_type": ["string", "string"],
  "monthly_budget": "string",
  "technology_maturity": "Low, Medium, or High",
  "digital_adoption_score": integer (0-100),
  "pain_points": ["string", "string"],
  "goals": ["string", "string"],
  "buying_triggers": ["string", "string"],
  "objections": ["string", "string"],
  "positioning": "string (1-2 sentences recommended product positioning)",
  "executive_summary": "string (3-4 sentences summarizing the ICP and why they are the best target)"
}}
"""

def _get_mock_icp() -> Dict[str, Any]:
    return {
        "industry": "Real Estate",
        "customer_segment": "Small Real Estate Agencies",
        "company_size": "1-20 Employees",
        "revenue_range": "$250k - $2M Annual Revenue",
        "geography": "United States",
        "buyer_type": ["Agency Owner", "Managing Broker", "Sales Director"],
        "monthly_budget": "$100 - $500",
        "technology_maturity": "Medium",
        "digital_adoption_score": 65,
        "pain_points": [
            "Manual lead tracking across spreadsheets",
            "Slow follow-up times resulting in lost deals",
            "Lack of central visibility into agent performance",
            "Data siloed in individual agents' phones and emails"
        ],
        "goals": [
            "Increase lead-to-close conversion rates",
            "Automate routine follow-up communications",
            "Gain visibility into team pipeline",
            "Reduce administrative overhead"
        ],
        "buying_triggers": [
            "Hiring new agents and needing to ramp them up quickly",
            "Losing a major deal due to poor follow-up",
            "Frustration with current generic CRM limitations"
        ],
        "objections": [
            "Perceived high cost and lack of immediate ROI",
            "Steep learning curve for non-technical agents",
            "Fear of disrupting existing, albeit inefficient, workflows"
        ],
        "positioning": "An AI-powered CRM purpose-built for small real estate agencies to automate follow-ups and close deals faster without the enterprise complexity.",
        "executive_summary": "This ICP represents independent real estate agencies that have outgrown spreadsheets but find enterprise CRMs too complex and expensive. They are highly motivated to increase close rates and standardize agent workflows. Targeting them first offers a clear value proposition with a shorter sales cycle."
    }

class ICPAgent:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.model_name = settings.GEMINI_MODEL
        if self.api_key:
            genai.configure(api_key=self.api_key)
            self.genai = genai
        else:
            self.genai = None

    def _validate_ai_output(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Validate AI response matches expected schema."""
        required_keys = [
            "industry", "customer_segment", "company_size", "buyer_type",
            "pain_points", "goals", "buying_triggers", "objections",
            "positioning", "executive_summary"
        ]
        for key in required_keys:
            if key not in data:
                raise ValueError(f"Missing required key in ICP response: {key}")
                
        # Basic type checking to ensure it can be parsed by Pydantic schema
        if not isinstance(data.get("buyer_type", []), list):
            data["buyer_type"] = [data["buyer_type"]]
            
        if not isinstance(data.get("pain_points", []), list):
            data["pain_points"] = []
            
        if not isinstance(data.get("goals", []), list):
            data["goals"] = []
            
        return data

    async def generate_icp(
        self,
        idea: str,
        industry: str,
        country: str,
        target_segment: str,
    ) -> CustomerICPBase:
        prompt = ICP_GENERATION_PROMPT.format(
            idea=idea or "Not specified",
            industry=industry or "Not specified",
            country=country or "Not specified",
            target_segment=target_segment or "Not specified",
        )

        if not self.genai or not self.api_key:
            logger.warning("Gemini API key missing — returning mock ICP data.")
            return CustomerICPBase(**_get_mock_icp())

        # First attempt
        try:
            result_data = await self._call_gemini(prompt)
            validated_data = self._validate_ai_output(result_data)
            return CustomerICPBase(**validated_data)
        except (ValueError, KeyError) as validation_err:
            logger.warning(f"ICP validation failed on first attempt: {validation_err}. Retrying...")

        # Retry once
        try:
            result_data = await self._call_gemini(prompt)
            validated_data = self._validate_ai_output(result_data)
            return CustomerICPBase(**validated_data)
        except Exception as retry_err:
            logger.error(f"ICP generation failed after retry: {retry_err}")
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

icp_agent = ICPAgent()