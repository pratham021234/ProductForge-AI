import json
import logging
from typing import Dict, Any, List
import google.generativeai as genai
from app.core.config import settings

logger = logging.getLogger(__name__)

class CompetitorResearchAgent:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.model_name = settings.GEMINI_MODEL
        if self.api_key:
            genai.configure(api_key=self.api_key)
            self.genai = genai
        else:
            self.genai = None

    async def research_competitor(self, competitor_name: str, industry: str) -> Dict[str, Any]:
        prompt = f"""
You are a senior AI Product Manager and Market Researcher.
Conduct deep research on the following competitor and return exactly the JSON format requested.
Do NOT use markdown blocks.

Competitor: {competitor_name}
Industry Context: {industry}

Tasks:
1. Provide a concise, accurate description (2-3 sentences).
2. Describe their specific target market.
3. List 3-5 core strengths.
4. List 3-5 core weaknesses or areas for improvement.
5. List any known or likely AI Features they have implemented.
6. List up to 10 prominent integrations they support (e.g., Slack, Salesforce, Zapier).

Output Format:
{{
  "name": "{competitor_name}",
  "description": "string",
  "target_market": "string",
  "strengths": ["string"],
  "weaknesses": ["string"],
  "ai_features": ["string"],
  "integrations": ["string"]
}}
"""
        if not self.genai or not self.api_key:
            logger.warning("Gemini API key missing, returning mock research.")
            return {
                "name": competitor_name,
                "description": f"Mock description for {competitor_name}.",
                "target_market": "Mid-market to Enterprise",
                "strengths": ["Strong brand", "Extensive features"],
                "weaknesses": ["High cost", "Steep learning curve"],
                "ai_features": ["Predictive text", "Automated scoring"],
                "integrations": ["Slack", "Google Workspace", "Salesforce"]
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
            logger.error(f"Gemini AI error in competitor research: {str(e)}")
            raise e
