import json
import logging
from typing import Dict, Any, List
import google.generativeai as genai
from app.core.config import settings

logger = logging.getLogger(__name__)

MARKET_GAP_PROMPT = """
You are a Principal Product Strategist and Market Analyst.
Analyze the following startup product idea and its discovered competitors.

Product Idea: {project_idea}

Competitors Data:
{competitors_json}

Your task is to identify key strategic market gaps based on this landscape. 
You must categorize these gaps into four specific types:
1. "Underserved Customers": Specific niche audiences, regions, or company sizes that the competitors are currently ignoring or underserving.
2. "Missing Features": Critical functionalities or workflows that the competitors lack, which could be a strong differentiator for the new product.
3. "Weak Pricing Areas": Flaws in how competitors price their products (e.g., too expensive for SMBs, lacking usage-based options, penalizing seat growth).
4. "Opportunity Segments": Broader strategic pivots, integration opportunities, or entirely new angles to attack the market.

Return EXACTLY the following JSON format. Do NOT use markdown code blocks.

{{
  "gaps": [
    {{
      "gap_type": "Underserved Customers",
      "title": "Small Real Estate Teams",
      "description": "Most CRMs focus on enterprise brokerages, leaving teams of 2-5 agents without an affordable, simple solution.",
      "opportunity_score": 8.5
    }},
    {{
      "gap_type": "Missing Features",
      "title": "AI Follow-up Automation",
      "description": "Competitors rely on manual email sequences; an automated, context-aware AI SMS follow-up would save hours.",
      "opportunity_score": 9.0
    }}
  ]
}}

Generate at least 2 distinct gaps for each of the four categories (total of 8+ gaps). Ensure high-quality, actionable insights. 
Score the opportunity between 1.0 and 10.0.
"""

class MarketGapAgent:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.model_name = settings.GEMINI_MODEL
        if self.api_key:
            genai.configure(api_key=self.api_key)
            self.genai = genai
        else:
            self.genai = None

    async def generate_gaps(self, project_idea: str, competitors: List[Dict[str, Any]]) -> Dict[str, Any]:
        competitors_json = json.dumps(competitors, indent=2)
        prompt = MARKET_GAP_PROMPT.format(project_idea=project_idea, competitors_json=competitors_json)
        
        if not self.genai or not self.api_key:
            logger.warning("Gemini API key missing, returning mock market gaps.")
            return {
                "gaps": [
                    {
                        "gap_type": "Underserved Customers",
                        "title": "Small Teams",
                        "description": "Mock description for underserved customers.",
                        "opportunity_score": 8.0
                    },
                    {
                        "gap_type": "Missing Features",
                        "title": "Advanced AI Integration",
                        "description": "Mock description for missing features.",
                        "opportunity_score": 9.0
                    },
                    {
                        "gap_type": "Weak Pricing Areas",
                        "title": "High Entry Price",
                        "description": "Mock description for weak pricing.",
                        "opportunity_score": 7.5
                    },
                    {
                        "gap_type": "Opportunity Segments",
                        "title": "International Expansion",
                        "description": "Mock description for opportunity segments.",
                        "opportunity_score": 8.5
                    }
                ]
            }

        try:
            model = self.genai.GenerativeModel(
                model_name=self.model_name,
                generation_config={"response_mime_type": "application/json"}
            )
            response = await model.generate_content_async(prompt)
            result_text = response.text
            if result_text.startswith("```json"):
                result_text = result_text.replace("```json\n", "").replace("```", "").strip()
            return json.loads(result_text)
        except Exception as e:
            logger.error(f"Gemini AI error in market gap generation: {str(e)}")
            raise e
