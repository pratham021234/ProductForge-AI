import logging
import json
from typing import Dict, Any

from app.agents.cost_agent.schemas import CostEstimationResultSchema
from app.agents.cost_agent.prompts import COST_ESTIMATION_PROMPT
from app.agents.utils.ai_provider import AIProvider

logger = logging.getLogger(__name__)

class CostAgent:
    def __init__(self, ai_provider: AIProvider):
        self.ai = ai_provider

    async def execute(
        self, 
        validation_data: Dict[str, Any], 
        pm_data: Dict[str, Any], 
        roadmap_data: Dict[str, Any], 
        architecture_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Executes the Cost Estimation.
        """
        try:
            logger.info("Executing Cost Agent")
            
            prompt = COST_ESTIMATION_PROMPT.format(
                validation_data=json.dumps(validation_data),
                pm_data=json.dumps(pm_data),
                roadmap_data=json.dumps(roadmap_data),
                architecture_data=json.dumps(architecture_data)
            )
            
            result: CostEstimationResultSchema = await self.ai.generate_structured(prompt, CostEstimationResultSchema)
            
            return result.model_dump()

        except Exception as e:
            logger.error(f"Cost Agent error: {e}")
            return {"error": str(e)}
