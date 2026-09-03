import json
import logging
from typing import Dict, Any
from app.core.config import settings

logger = logging.getLogger(__name__)

class GeminiValidationProvider:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.model_name = "gemini-1.5-pro"
        
        if not self.api_key:
            logger.warning("GEMINI_API_KEY is not set. AI analysis will fail or return mock data in development.")
            
        try:
            import google.generativeai as genai
            if self.api_key:
                genai.configure(api_key=self.api_key)
            self.genai = genai
        except ImportError:
            self.genai = None
            logger.warning("google-generativeai package not installed.")

    async def analyze_idea(self, idea_data: dict) -> Dict[str, Any]:
        prompt = f"""
You are a senior AI Product Manager and Startup Analyst.
Please evaluate the following startup idea and provide a strict JSON response.
Do NOT use markdown blocks, do NOT add explanations outside the JSON.

Startup Idea Parameters:
- Idea: {idea_data.get('idea_title')}
- Industry: {idea_data.get('industry')}
- Country: {idea_data.get('country')}
- Customer Segment: {idea_data.get('customer_segment')}
- Problem: {idea_data.get('problem_description')}
- Target Users: {idea_data.get('target_users')}

Evaluate the idea and return exactly this JSON structure:
{{
  "pain_score": float (0.0 to 10.0),
  "market_score": float (0.0 to 10.0),
  "competition_score": float (0.0 to 10.0, higher means more competition),
  "risk_score": float (0.0 to 10.0, higher means higher risk),
  "opportunity_score": float (0.0 to 10.0),
  "overall_validation_score": float (0.0 to 10.0),
  "summary": "string, 1-2 sentences"
}}
"""
        if not self.genai or not self.api_key:
            # Fallback mock for local dev if missing API key
            return {
                "pain_score": 8.0,
                "market_score": 7.5,
                "competition_score": 6.0,
                "risk_score": 5.0,
                "opportunity_score": 8.5,
                "overall_validation_score": 7.5,
                "summary": "MOCK RESPONSE: Strong potential but requires careful execution."
            }
            
        try:
            model = self.genai.GenerativeModel(
                model_name=self.model_name,
                generation_config={"response_mime_type": "application/json"}
            )
            response = await model.generate_content_async(prompt)
            result_text = response.text
            
            # Clean possible markdown if model ignores mime type
            if result_text.startswith("```json"):
                result_text = result_text.replace("```json\n", "").replace("```", "").strip()
                
            data = json.loads(result_text)
            return data
        except Exception as e:
            logger.error(f"Gemini AI error: {str(e)}")
            raise e

    async def generate_full_report(self, idea_data: dict, scores: dict) -> Dict[str, Any]:
        prompt = f"""
You are a senior AI Product Manager and Startup Analyst.
Please evaluate the following startup idea and provide a strict JSON response.
Do NOT use markdown blocks, do NOT add explanations outside the JSON.

CRITICAL RULES:
- No fabricated statistics, research, competitors, or customer interviews.
- No fake citations or unsupported market-size claims.
- Clearly distinguish facts from inference.
- Explain reasoning behind conclusions.
- Keep analysis specific to the submitted idea and maintain professional product-management language.

Startup Idea Parameters:
- Idea: {idea_data.get('idea_title')}
- Industry: {idea_data.get('industry')}
- Customer Segment: {idea_data.get('customer_segment')}
- Problem: {idea_data.get('problem_description')}
- Target Users: {idea_data.get('target_users')}

Previous Evaluation Scores:
- Pain Score: {scores.get('pain_score')}
- Market Score: {scores.get('market_score')}
- Risk Score: {scores.get('risk_score')}

Evaluate the idea and return exactly this JSON structure:
{{
  "executive_summary": {{
    "overview": "string",
    "key_opportunity": "string",
    "biggest_risk": "string",
    "recommended_next_action": "string"
  }},
  "problem_analysis": {{
    "problem_statement": "string",
    "pain_points": ["string"],
    "current_alternatives": ["string"],
    "severity_assessment": "string"
  }},
  "target_customer_analysis": {{
    "primary_customer": "string",
    "secondary_customer": "string",
    "early_adopter_profile": "string",
    "customer_needs": ["string"],
    "pain_points": ["string"],
    "buying_motivation": ["string"],
    "adoption_barriers": ["string"]
  }},
  "market_opportunity": {{
    "market_attractiveness": "string",
    "opportunity_assessment": "string",
    "competitive_intensity": "string",
    "differentiation_opportunity": "string"
  }},
  "demand_indicators": {{
    "evidence": ["string"],
    "inferences": ["string"],
    "unknowns": ["string"]
  }},
  "challenges": [
    {{
      "category": "string",
      "challenge": "string",
      "severity": "string",
      "explanation": "string",
      "mitigation": "string"
    }}
  ],
  "recommendations": {{
    "immediate_actions": ["string"],
    "product_recommendations": ["string"],
    "validation_recommendations": ["string"],
    "strategic_recommendation": "string"
  }},
  "final_summary": {{
    "top_strengths": ["string"],
    "top_risks": ["string"],
    "top_next_steps": ["string"],
    "confidence_level": "string"
  }}
}}
"""
        if not self.genai or not self.api_key:
            return {
                "executive_summary": {
                    "overview": "MOCK OVERVIEW",
                    "key_opportunity": "MOCK OPPORTUNITY",
                    "biggest_risk": "MOCK RISK",
                    "recommended_next_action": "MOCK ACTION"
                }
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
            logger.error(f"Gemini AI error in full report: {str(e)}")
            raise e

    async def analyze_competitors(self, idea_data: dict) -> Dict[str, Any]:
        prompt = f"""
You are a senior AI Product Manager and Competitor Analyst.
Evaluate the following startup idea and discover relevant competitors.
Provide a strict JSON response. Do NOT use markdown blocks.

Startup Idea:
- Idea: {idea_data.get('idea_title')}
- Problem: {idea_data.get('problem_description')}
- Target Users: {idea_data.get('target_users')}

Tasks:
1. Identify the 'industry', 'market', and 'customer_segment' for this idea.
2. Discover 3-5 DIRECT competitors (products solving the exact same problem).
3. Discover 2-4 INDIRECT competitors (alternative solutions or workarounds).

Evaluate and return exactly this JSON structure:
{{
  "industry": "string",
  "market": "string",
  "customer_segment": "string",
  "competitors": [
    {{
      "name": "string",
      "website": "string (valid URL or empty)",
      "category": "string (e.g., CRM, Productivity)",
      "description": "string (1-2 sentences)",
      "competitor_type": "string (Direct or Indirect)"
    }}
  ]
}}
"""
        if not self.genai or not self.api_key:
            return {
                "industry": "Software",
                "market": "B2B SaaS",
                "customer_segment": "Enterprise",
                "competitors": [
                    {
                        "name": "HubSpot",
                        "website": "https://hubspot.com",
                        "category": "CRM",
                        "description": "CRM platform for sales and marketing teams",
                        "competitor_type": "Direct"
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
            logger.error(f"Gemini AI error in competitor analysis: {str(e)}")
            raise e

    async def generate_json(self, prompt: str) -> Dict[str, Any]:
        if not self.api_key or not self.genai:
            return {}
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
            logger.error(f"Gemini AI generate_json error: {str(e)}")
            return {}

GeminiProvider = GeminiValidationProvider

