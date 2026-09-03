from typing import Any, Dict
from datetime import datetime

from app.agents.base_agent import BaseAgent
from app.agents.state.project_state import ProjectState
from app.agents.state.state_models import PersonaState
from app.agents.state.constants import AgentName
from app.agents.utils.ai_provider import AIProvider
from app.agents.persona.persona_prompts import PERSONA_RESEARCH_PROMPT
from app.schemas.persona import PersonaAgentResponse

class PersonaAgent(BaseAgent):
    def __init__(self, ai_provider: AIProvider):
        super().__init__(name=AgentName.PERSONA, description="Generates target audience personas and journeys")
        self.ai = ai_provider

    async def _execute(self, state: ProjectState) -> ProjectState:
        # Construct the context
        idea_context = state.idea.idea
        industry = state.idea.industry or "Unknown"
        segment = state.idea.segment or "Unknown"
        country = state.idea.country or "Global"
        
        comp_state = state.competitors
        competitor_count = len(comp_state.competitors) if comp_state else 0
        market_gaps = []
        if comp_state and getattr(comp_state, "market_gaps", None):
            market_gaps = [g.get("gap", "") for g in comp_state.market_gaps]
            
        market_gaps_str = ", ".join(market_gaps) if market_gaps else "No specific gaps identified."
        
        prompt = PERSONA_RESEARCH_PROMPT.format(
            idea=idea_context,
            industry=industry,
            segment=segment,
            country=country,
            competitor_count=competitor_count,
            market_gaps=market_gaps_str
        )

        # Call AI Provider
        result: PersonaAgentResponse = await self.ai.generate_structured(prompt, PersonaAgentResponse)
        
        personas_list = [p.model_dump() for p in result.personas]
        icp_dict = result.icp.model_dump()
        jtbd_list = [j.model_dump() for j in result.jtbd]
        journey_list = [uj.model_dump() for uj in result.user_journey]
        
        state.personas = PersonaState(
            personas=personas_list,
            icp=icp_dict,
            jtbd=jtbd_list,
            user_journey=journey_list,
            completed_at=datetime.utcnow()
        )
        
        return state
