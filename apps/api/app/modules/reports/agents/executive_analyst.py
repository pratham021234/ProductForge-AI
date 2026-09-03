import json
import logging
from typing import Dict, Any

from app.core.config import settings
from app.modules.reports.executive_schemas import ExecutiveAnalysisLLMOutput

import google.generativeai as genai

logger = logging.getLogger(__name__)

class ExecutiveAnalysisAgent:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.model_name = settings.GEMINI_MODEL or "gemini-1.5-pro"
        if self.api_key:
            genai.configure(api_key=self.api_key)
            self.genai = genai
        else:
            self.genai = None

    def calculate_overall_score(self, breakdown: Dict[str, float]) -> int:
        weights = {
            "problem_severity": 0.15,
            "market_opportunity": 0.15,
            "demand_evidence": 0.15,
            "competitive_position": 0.10,
            "differentiation": 0.10,
            "customer_fit": 0.10,
            "mvp_feasibility": 0.10,
            "technical_feasibility": 0.05,
            "economics": 0.05,
            "risk": 0.05
        }
        total = 0.0
        for k, weight in weights.items():
            val = breakdown.get(k, 0.0)
            total += (val * 10.0) * weight
        
        # Bound it
        score = int(round(total))
        return max(0, min(100, score))

    async def generate_analysis(self, report_data: Dict[str, Any]) -> ExecutiveAnalysisLLMOutput:
        schema_json = json.dumps(ExecutiveAnalysisLLMOutput.model_json_schema())
        
        prompt = f"""
You are an expert AI Chief Product Officer.
Your task is to analyze the following aggregated product intelligence and produce a strictly formatted JSON response representing the Executive Analysis.

# RULES
1. Rely ONLY on the provided evidence. If a section is "unavailable", do NOT invent data for it.
2. Be brutally honest and commercially realistic. Do not give artificially high scores or ignore risks.
3. When modules disagree, explicitly identify the conflict.
4. Your output MUST exactly match the provided JSON schema. Do not include markdown blocks like ```json, just output raw JSON text.

# INPUT DATA
{json.dumps(report_data, indent=2)}

# REQUIRED JSON SCHEMA
{schema_json}
"""
        if not self.genai or not self.api_key:
            logger.warning("Gemini API key missing, returning mock executive analysis.")
            return self._mock_response()

        try:
            model = self.genai.GenerativeModel(
                model_name=self.model_name,
                generation_config={"response_mime_type": "application/json"}
            )
            response = await model.generate_content_async(prompt)
            result_text = response.text
            if result_text.startswith("```json"):
                result_text = result_text.replace("```json\n", "").replace("```", "").strip()
            
            data = json.loads(result_text)
            return ExecutiveAnalysisLLMOutput(**data)
        except Exception as e:
            logger.error(f"Gemini AI error in executive analysis: {str(e)}")
            raise e

    def _mock_response(self) -> ExecutiveAnalysisLLMOutput:
        return ExecutiveAnalysisLLMOutput(
            decision="PROCEED_WITH_CAUTION",
            confidence="medium",
            executive_summary="Mocked executive summary showing strong potential but competitive risks.",
            score_breakdown={
                "problem_severity": 8.0,
                "market_opportunity": 7.5,
                "demand_evidence": 8.5,
                "competitive_position": 6.0,
                "differentiation": 7.0,
                "customer_fit": 8.0,
                "mvp_feasibility": 9.0,
                "technical_feasibility": 8.5,
                "economics": 7.0,
                "risk": 6.5
            },
            opportunities=[{
                "title": "Mock Opportunity",
                "description": "Mock description.",
                "evidence": ["Mock evidence"],
                "impact": "high",
                "confidence": 0.8
            }],
            risks=[{
                "title": "Mock Risk",
                "description": "Mock description.",
                "severity": "medium",
                "probability": 0.5,
                "evidence": ["Mock evidence"],
                "mitigation": "Mock mitigation"
            }],
            strategic_recommendations=[{
                "title": "Mock Recommendation",
                "action": "Do something",
                "reason": "Because mock",
                "priority": "high",
                "expected_impact": "high",
                "related_module": "mock_module"
            }],
            product_positioning={
                "category": "Mock Category",
                "primary_customer": "Mock Customer",
                "primary_problem": "Mock Problem",
                "core_benefit": "Mock Benefit",
                "differentiator": "Mock Differentiator",
                "alternative": "Mock Alternative",
                "one_line_positioning": "Mock Positioning",
                "positioning_statement": "For X who Y we provide Z."
            },
            why_product_could_win="It's just a mock",
            why_product_could_fail="Because it's a mock",
            recommended_next_steps=[{
                "order": 1,
                "action": "Proceed",
                "reason": "Test",
                "priority": "high",
                "estimated_effort": "low"
            }]
        )
