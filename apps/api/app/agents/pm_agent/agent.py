import logging
import json
from typing import Dict, Any

from app.agents.pm_agent.schemas import PMAgentState
from app.agents.pm_agent.prompts import (
    FEATURE_DISCOVERY_PROMPT,
    MVP_SCOPE_PROMPT,
    RICE_SCORING_PROMPT,
    ICE_SCORING_PROMPT,
    MOSCOW_CLASSIFICATION_PROMPT,
    PRODUCT_STRATEGY_PROMPT
)
from app.schemas.pm import (
    FeatureDiscoveryAgentResponse,
    MVPScopeAgentResponse,
    RICEAgentResponse,
    ICEAgentResponse,
    MoSCoWAgentResponse,
    ProductStrategyAgentResponse
)
from app.agents.utils.ai_provider import AIProvider

logger = logging.getLogger(__name__)

class PMAgent:
    """Product Manager Agent Orchestrator"""
    
    def __init__(self, ai_provider: AIProvider):
        self.ai = ai_provider

    async def execute(self, state: PMAgentState) -> PMAgentState:
        try:
            logger.info(f"Starting PM Agent for project {state.get('project_id')}")
            
            val_data = json.dumps(state.get("validation_data", {}))
            comp_data = json.dumps(state.get("competitor_data", {}))
            pers_data = json.dumps(state.get("persona_data", {}))
            
            # 1. Feature Discovery
            feature_prompt = FEATURE_DISCOVERY_PROMPT.format(
                validation_data=val_data,
                competitor_data=comp_data,
                persona_data=pers_data
            )
            features_resp = await self.ai.generate_structured(feature_prompt, FeatureDiscoveryAgentResponse)
            
            all_features = (
                features_resp.must_have + 
                features_resp.should_have + 
                features_resp.could_have + 
                features_resp.future
            )
            
            # Convert models to dicts
            features_dicts = [f.model_dump() for f in all_features]
            
            # 2. MVP Scope
            scope_prompt = MVP_SCOPE_PROMPT.format(features_data=json.dumps(features_dicts))
            scope_resp = await self.ai.generate_structured(scope_prompt, MVPScopeAgentResponse)
            
            # Map features
            final_features = []
            build_now_list = []
            
            for f in all_features:
                name = f.name
                
                # Default categorization
                scope_category = "Do Not Build"
                scope_reasoning = scope_resp.do_not_build_reasoning
                
                if name in scope_resp.build_now:
                    scope_category = "Build Now"
                    scope_reasoning = scope_resp.build_now_reasoning
                    build_now_list.append(name)
                elif name in scope_resp.build_later:
                    scope_category = "Build Later"
                    scope_reasoning = scope_resp.build_later_reasoning
                
                # Score RICE
                rice_prompt = RICE_SCORING_PROMPT.format(feature_name=name, feature_description=f.description)
                rice_resp = await self.ai.generate_structured(rice_prompt, RICEAgentResponse)
                
                # Score ICE
                ice_prompt = ICE_SCORING_PROMPT.format(feature_name=name, feature_description=f.description)
                ice_resp = await self.ai.generate_structured(ice_prompt, ICEAgentResponse)
                
                # Score MoSCoW
                moscow_prompt = MOSCOW_CLASSIFICATION_PROMPT.format(feature_name=name, feature_description=f.description)
                moscow_resp = await self.ai.generate_structured(moscow_prompt, MoSCoWAgentResponse)
                
                # Build complete object
                feat_dict = f.model_dump()
                feat_dict["priority"] = {
                    "mvp_scope_category": scope_category,
                    "mvp_scope_reasoning": scope_reasoning,
                    "rice_score": rice_resp.rice.model_dump(),
                    "ice_score": ice_resp.ice.model_dump(),
                    "moscow_score": moscow_resp.moscow.model_dump()
                }
                final_features.append(feat_dict)
                
            # 3. Product Strategy
            strategy_prompt = PRODUCT_STRATEGY_PROMPT.format(
                validation_data=val_data,
                build_now_features=json.dumps(build_now_list)
            )
            strategy_resp = await self.ai.generate_structured(strategy_prompt, ProductStrategyAgentResponse)
            
            # Update state
            state["features"] = final_features
            state["strategy"] = strategy_resp.strategy.model_dump()
            state["recommendations"] = [r.model_dump() for r in strategy_resp.recommendations]
            state["status"] = "SUCCESS"
            
            return state

        except Exception as e:
            logger.error(f"PM Agent error: {e}")
            state["status"] = f"ERROR: {str(e)}"
            return state


class PMAgentWorkflow:
    async def run(self, initial_state: PMAgentState) -> PMAgentState:
        from app.agents.pm_agent.graph.nodes.pm_agent_node import (
            analyze_research,
            generate_features,
            score_and_prioritize,
            define_scope,
            generate_prds
        )
        state = dict(initial_state)
        state = await analyze_research(state)
        if "ERROR" in state.get("status", ""):
            return state
        state = await generate_features(state)
        if "ERROR" in state.get("status", ""):
            return state
        state = await score_and_prioritize(state)
        if "ERROR" in state.get("status", ""):
            return state
        state = await define_scope(state)
        if "ERROR" in state.get("status", ""):
            return state
        state = await generate_prds(state)
        return state

pm_agent_workflow = PMAgentWorkflow()

