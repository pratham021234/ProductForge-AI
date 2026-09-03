import json
import logging
from typing import Dict, Any

from app.agents.pm_agent.schemas import PMAgentState
from app.agents.pm_agent.prompts import ANALYZE_RESEARCH_PROMPT
from app.services.gemini_provider import GeminiProvider

# We will import the existing Module 5 Agents/Services to avoid duplication
from app.modules.module5_feature_extraction.agent import module5_feature_extraction_agent
from app.modules.module5_prioritization.agent import module5_prioritization_agent
from app.modules.module5_mvp_scope.agent import module5_mvp_scope_agent
from app.modules.module5_prd.agent import module5_prd_agent

logger = logging.getLogger(__name__)

async def analyze_research(state: PMAgentState) -> PMAgentState:
    """Phase 1: Synthesize all research context into actionable pain points and gaps."""
    print("--- PM AGENT: ANALYZE RESEARCH ---")
    
    llm = GeminiProvider()
    prompt = ANALYZE_RESEARCH_PROMPT.format(context=json.dumps(state['context']))
    
    try:
        response = await llm.generate(prompt)
        
        # Clean response
        if response.startswith("```json"): response = response[7:-3]
        elif response.startswith("```"): response = response[3:-3]
            
        data = json.loads(response.strip())
        state['research_analysis'] = data
        state['status'] = "RESEARCH_ANALYZED"
    except Exception as e:
        state['errors'].append(f"analyze_research failed: {e}")
        state['status'] = "ERROR"
        
    return state


async def generate_features(state: PMAgentState) -> PMAgentState:
    """Phase 2: Generate candidate features based on the synthesized research."""
    print("--- PM AGENT: GENERATE FEATURES ---")
    
    try:
        # Leverage the existing feature extraction agent, feeding it the synthesized context
        # (Assuming the existing agent accepts context dict)
        features = await module5_feature_extraction_agent.generate_features(
            context_data={"analysis": state['research_analysis']}
        )
        
        # Convert Pydantic output to list of dicts for state tracking
        state['feature_candidates'] = [{"name": f.name, "description": f.description, "category": f.category} for f in features]
        state['status'] = "FEATURES_GENERATED"
    except Exception as e:
        state['errors'].append(f"generate_features failed: {e}")
        state['status'] = "ERROR"
        
    return state


async def score_and_prioritize(state: PMAgentState) -> PMAgentState:
    """Phase 3 & 4: Score and Rank Features (RICE, ICE, MoSCoW)"""
    print("--- PM AGENT: SCORE & PRIORITIZE ---")
    
    scored_features = []
    try:
        for feat in state['feature_candidates']:
            res = await module5_prioritization_agent.prioritize_feature(
                context_data=state['research_analysis'],
                feature_name=feat['name'],
                feature_desc=feat['description']
            )
            
            scored_features.append({
                "feature_name": feat['name'],
                "priority_score": res.priority_rank,
                "rice_score": res.rice_score,
                "ice_score": res.ice_score,
                "moscow": res.moscow_category,
                "rice_impact": res.rice_impact,
                "rice_effort": res.rice_effort,
                "rice_confidence": res.rice_confidence,
                "rice_reach": res.rice_reach,
                "ai_reasoning": res.ai_reasoning
            })
            
        state['priority_scores'] = scored_features
        state['status'] = "FEATURES_SCORED"
    except Exception as e:
        state['errors'].append(f"score_and_prioritize failed: {e}")
        state['status'] = "ERROR"
        
    return state


async def define_scope(state: PMAgentState) -> PMAgentState:
    """Phase 5: Define MVP Scope (Build Now, Later, Avoid)"""
    print("--- PM AGENT: DEFINE MVP SCOPE ---")
    
    try:
        scope = await module5_mvp_scope_agent.generate_mvp_scope(
            context_data=state['research_analysis'],
            prioritized_features=state['priority_scores']
        )
        
        state['mvp_scope'] = {
            "build_now": [f.feature_name for f in scope.build_now],
            "build_later": [f.feature_name for f in scope.build_later],
            "avoid": [f.feature_name for f in scope.avoid]
        }
        state['status'] = "SCOPE_DEFINED"
    except Exception as e:
        state['errors'].append(f"define_scope failed: {e}")
        state['status'] = "ERROR"
        
    return state


async def generate_prds(state: PMAgentState) -> PMAgentState:
    """Phase 6: Generate PRDs for MVP features"""
    print("--- PM AGENT: GENERATE PRDS ---")
    
    prds = []
    try:
        # Only generate PRDs for BUILD NOW items to save time/tokens
        build_now_features = state['mvp_scope'].get("build_now", [])
        
        for feature_name in build_now_features:
            prd_out = await module5_prd_agent.generate_prd(
                context_data=state['research_analysis'],
                feature_name=feature_name
            )
            
            prds.append({
                "feature_name": feature_name,
                "purpose": prd_out.purpose,
                "business_value": prd_out.business_value,
                "functional_requirements": prd_out.functional_requirements
                # Keeping state representation lightweight
            })
            
        state['prds'] = prds
        state['status'] = "PRDS_GENERATED"
    except Exception as e:
        state['errors'].append(f"generate_prds failed: {e}")
        state['status'] = "ERROR"
        
    return state
