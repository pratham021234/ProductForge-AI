import json
import logging
from typing import Dict, Any, List
import google.generativeai as genai
from app.core.config import settings

logger = logging.getLogger(__name__)

class FeatureMatrixAgent:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.model_name = settings.GEMINI_MODEL
        if self.api_key:
            genai.configure(api_key=self.api_key)
            self.genai = genai
        else:
            self.genai = None

    async def generate_matrix(self, project_idea: str, competitors: List[Dict[str, Any]]) -> Dict[str, Any]:
        competitors_json = json.dumps(competitors, indent=2)
        
        prompt = f"""
You are a Staff AI Product Manager.
Analyze the following startup product idea and the list of competitors.

Product Idea: {project_idea}

Competitors Data:
{competitors_json}

Your task is to extract all prominent features, capabilities, and integrations across ALL competitors, normalize the feature names (remove duplicates or closely related terms by choosing a single canonical name), and then map which competitors have which features.
You must also map the expected features for the proposed Product Idea.

Support Status strings should be one of: "Yes", "No", "Partial", "Planned"

Categories must be one of: "Core Features", "Automation", "Analytics", "AI Features", "Integrations", "Security", "Collaboration", "Reporting", "Mobile", "Customization"

Return EXACTLY the following JSON format. Do NOT use markdown code blocks.
{{
  "features": [
    {{
      "name": "Feature Name (e.g. Lead Management)",
      "category": "Category Name",
      "product_idea": {{
        "is_supported": true,
        "status_text": "Planned"
      }},
      "competitors": {{
        "competitor_id_1": {{
          "is_supported": true,
          "status_text": "Yes"
        }},
        "competitor_id_2": {{
          "is_supported": false,
          "status_text": "No"
        }}
      }}
    }}
  ]
}}

Note: Ensure every feature includes a mapping for the product_idea and ALL competitor_ids provided in the Competitors Data.
"""
        if not self.genai or not self.api_key:
            logger.warning("Gemini API key missing, returning mock feature matrix.")
            comp_ids = [c["id"] for c in competitors]
            mock_comps = {
                cid: {"is_supported": True, "status_text": "Yes"} for cid in comp_ids
            }
            return {
                "features": [
                    {
                        "name": "CRM Dashboard",
                        "category": "Core Features",
                        "product_idea": {"is_supported": True, "status_text": "Planned"},
                        "competitors": mock_comps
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
            logger.error(f"Gemini AI error in feature matrix generation: {str(e)}")
            raise e
