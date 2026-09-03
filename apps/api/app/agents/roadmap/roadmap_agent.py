import logging
import json
from typing import Dict, Any

from app.agents.roadmap.roadmap_models import RoadmapResultSchema
from app.agents.roadmap.roadmap_prompts import ROADMAP_PROMPT
from app.agents.utils.ai_provider import AIProvider

logger = logging.getLogger(__name__)

class RoadmapAgent:
    def __init__(self, ai_provider: AIProvider):
        self.ai = ai_provider

    async def execute(self, pm_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Executes the roadmap generation. 
        It receives the previously generated PM data from the graph state.
        """
        try:
            logger.info("Executing Roadmap Agent")
            
            # Format Prompt
            prompt = ROADMAP_PROMPT.format(pm_data=json.dumps(pm_data))
            
            # Request Structured Output
            result: RoadmapResultSchema = await self.ai.generate_structured(prompt, RoadmapResultSchema)
            
            return result.model_dump()

        except Exception as e:
            logger.error(f"Roadmap Agent error: {e}")
            return {"error": str(e)}
