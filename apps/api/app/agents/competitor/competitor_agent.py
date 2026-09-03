from typing import Any, Dict
from datetime import datetime

from app.agents.base_agent import BaseAgent
from app.agents.state.project_state import ProjectState
from app.agents.state.state_models import CompetitorState
from app.agents.state.constants import AgentName
from app.agents.utils.ai_provider import AIProvider
from app.agents.competitor.competitor_prompts import COMPETITOR_RESEARCH_PROMPT
from app.schemas.competitor import CompetitorAgentResponse

class CompetitorAgent(BaseAgent):
    def __init__(self, ai_provider: AIProvider):
        super().__init__(name=AgentName.COMPETITOR, description="Generates competitor analysis")
        self.ai = ai_provider

    async def _execute(self, state: ProjectState) -> ProjectState:
        # Construct the context
        idea_context = state.idea.idea
        industry = state.idea.industry or "Unknown"
        segment = state.idea.segment or "Unknown"
        country = state.idea.country or "Global"
        
        val_state = state.validation
        validation_summary = val_state.executive_summary if val_state else "No validation data available."
        
        prompt = COMPETITOR_RESEARCH_PROMPT.format(
            idea=idea_context,
            industry=industry,
            segment=segment,
            country=country,
            validation_summary=validation_summary
        )

        # Call AI Provider
        result: CompetitorAgentResponse = await self.ai.generate_structured(prompt, CompetitorAgentResponse)
        
        # We need to map the output to the Dict[str, Any] format in CompetitorState.
        # Alternatively, CompetitorState could be updated to hold Pydantic models directly, 
        # but the prompt specified the agent should update state using the standard typed way.
        
        competitors_list = [c.model_dump() for c in result.competitors]
        comp_state = CompetitorState(
            competitors=competitors_list,
            pricing_analysis=result.pricing_analysis.model_dump(),
            feature_matrix=[fm.model_dump() for fm in result.feature_matrix],
            market_gaps=[mg.model_dump() for mg in result.market_gaps],
            completed_at=datetime.utcnow()
        )
        
        state.competitors = comp_state
        return state
