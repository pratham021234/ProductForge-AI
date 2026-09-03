import json
from typing import Dict, Any, List

def build_blueprint_context(
    project: Any,
    mvp: Any,
    tech_stack: Any,
    db_schema: Any,
    api_spec: Any,
    system_spec: Any,
    infra_profiles: List[Any],
    reviews: List[Any]
) -> Dict[str, Any]:
    """Aggregates all architecture artifacts into a unified structured dictionary."""
    
    # 1. Executive Summary
    executive_summary = {
        "project_name": project.name if project else "Unknown Project",
        "description": project.description if project else "",
        "industry": project.industry if hasattr(project, 'industry') else "Technology",
    }
    
    # 2. Technology Stack
    stack_data = tech_stack.stack_json if tech_stack else {}
    
    # 3. Database
    db_data = db_schema.schema_json if db_schema else {}
    sql_schema = db_schema.sql_schema if db_schema else ""
    
    # 4. API Specification
    api_data = api_spec.specification_json if api_spec else {}
    
    # 5. System Architecture
    sys_data = system_spec.architecture_json if system_spec else {}
    sys_mermaid = system_spec.mermaid_code if system_spec else ""
    
    # 6. Infrastructure
    # Use the 'growth' profile as the default representative infrastructure in the report if available
    infra_data = {}
    if infra_profiles:
        selected_infra = next((i for i in infra_profiles if i.profile == 'growth'), infra_profiles[0])
        infra_data = {
            "profile": selected_infra.profile,
            "fit_score": selected_infra.fit_score,
            "cost_min": selected_infra.estimated_monthly_min,
            "cost_max": selected_infra.estimated_monthly_max,
            "services": selected_infra.recommendation_data.get('services', []),
            "deployment_plan": selected_infra.deployment_plan.get('steps', []),
            "diagram": selected_infra.architecture_diagram,
            "user_overrides": selected_infra.user_overrides or {}
        }
        
    # 7. Reviews
    review_data = {}
    if reviews:
        latest_review = reviews[0]
        review_data = {
            "overall_score": latest_review.overall_score,
            "security_score": latest_review.security_score,
            "scalability_score": latest_review.scalability_score,
            "reliability_score": latest_review.reliability_score,
            "performance_score": latest_review.performance_score,
            "infrastructure_score": latest_review.infrastructure_score,
            "ai_safety_score": latest_review.ai_safety_score,
            "summary": latest_review.summary,
            "findings": [
                {
                    "title": f.title,
                    "severity": f.severity,
                    "category": f.category,
                    "impact": f.impact,
                    "recommendation": f.recommendation_text
                } for f in latest_review.findings
            ],
            "recommendations": [
                {
                    "title": r.title,
                    "description": r.description,
                    "priority": r.priority,
                    "effort": r.estimated_effort
                } for r in latest_review.recommendations
            ]
        }

    return {
        "executive_summary": executive_summary,
        "tech_stack": stack_data,
        "database": {
            "schema": db_data,
            "sql": sql_schema
        },
        "apis": api_data,
        "system_architecture": {
            "data": sys_data,
            "mermaid": sys_mermaid
        },
        "infrastructure": infra_data,
        "review": review_data
    }
