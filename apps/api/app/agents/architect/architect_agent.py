import logging
import json
from typing import Dict, Any

from app.agents.architect.architect_models import ArchitectureResultSchema
from app.agents.architect.architect_prompts import ARCHITECT_PROMPT
from app.agents.utils.ai_provider import AIProvider

logger = logging.getLogger(__name__)

class ArchitectAgent:
    def __init__(self, ai_provider: AIProvider):
        self.ai = ai_provider

    async def execute(self, pm_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Executes the Architecture generation based on the PM Data.
        """
        try:
            logger.info("Executing Architect Agent")
            
            # Format Prompt
            prompt = ARCHITECT_PROMPT.format(pm_data=json.dumps(pm_data))
            
            # Request Structured Output
            result: ArchitectureResultSchema = await self.ai.generate_structured(prompt, ArchitectureResultSchema)
            
            return result.model_dump()

        except Exception as e:
            logger.error(f"Architect Agent error: {e}")
            return {"error": str(e)}
