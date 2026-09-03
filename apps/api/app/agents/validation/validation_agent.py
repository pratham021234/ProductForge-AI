import logging
from typing import Optional

from app.agents.base_agent import BaseAgent
from app.agents.schemas.agent_schema import AgentMetadata
from app.agents.state.project_state import ProjectState, ValidationState
from app.agents.exceptions import AgentExecutionException
from app.agents.validation.service import ValidationLLMService
from app.agents.validation.scoring import calculate_validation_score

logger = logging.getLogger(__name__)

class ValidationAgent(BaseAgent):
    """
    The Validation Agent.
    Evaluates startup ideas for problem severity, market opportunity, and risks.
    Outputs validation scores and an executive summary.
    """
    
    def __init__(self):
        super().__init__()
        self.llm_service = ValidationLLMService()
        
    def get_metadata(self) -> AgentMetadata:
        return AgentMetadata(
            name="ValidationAgent",
            version="1.0.0",
            description="Evaluates startup ideas and assigns scores",
            retries=3,
            dependencies=[] # First agent in the graph
        )
        
    async def execute(self, state: ProjectState) -> ProjectState:
        idea = state.idea
        if not idea:
            raise AgentExecutionException("Idea missing from state", agent_name=self.metadata.name)
            
        try:
            # 1. Call LLM Service
            self.logger.info("Calling Gemini 2.5 Pro for validation analysis...")
            result = await self.llm_service.analyze_idea(
                idea_title=idea.title,
                industry=idea.industry or "Unknown",
                target_users=idea.target_audience or "Unknown",
                problem_description=idea.problem or "Not provided",
                context=idea.context or ""
            )
            
            # 2. Calculate Final Score
            self.logger.info("Calculating validation scores...")
            overall_score = calculate_validation_score(
                pain_score=result.pain_score,
                market_score=result.market_score,
                risk_score=result.risk_score
            )
            
            # 3. Update State
            self.logger.info(f"Validation complete. Overall Score: {overall_score}")
            
            validation_state = ValidationState(
                is_valid=True,
                validation_score=overall_score,
                pain_score=result.pain_score,
                market_score=result.market_score,
                risk_score=result.risk_score,
                executive_summary=result.executive_summary,
                strengths=result.strengths,
                risks=result.risks,
                suggestions=result.suggestions
            )
            
            state.validation = validation_state
            
            return state
            
        except Exception as e:
            self.logger.error(f"Error executing Validation Agent: {str(e)}")
            raise AgentExecutionException(f"Validation failed: {str(e)}", agent_name=self.metadata.name, original_error=e)
