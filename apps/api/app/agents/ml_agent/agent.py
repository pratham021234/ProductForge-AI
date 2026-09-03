import logging
import json
from typing import Dict, Any

from app.agents.ml_agent.schemas import PredictionExplainabilitySchema
from app.agents.ml_agent.prompts import ML_EXPLAINABILITY_PROMPT
from app.agents.utils.ai_provider import AIProvider

logger = logging.getLogger(__name__)

class MLAgent:
    def __init__(self, ai_provider: AIProvider):
        self.ai = ai_provider

    async def generate_explanation(self, probability: float, risk_level: str, features: Dict[str, Any]) -> str:
        """Generates ML explainability reasoning via LLM."""
        try:
            prompt = ML_EXPLAINABILITY_PROMPT.format(
                probability=probability,
                risk_level=risk_level,
                features=json.dumps(features)
            )
            result: PredictionExplainabilitySchema = await self.ai.generate_structured(prompt, PredictionExplainabilitySchema)
            return result.explanation
        except Exception as e:
            logger.error(f"ML Explainability Agent error: {e}")
            return "Unable to generate prediction explanation."
