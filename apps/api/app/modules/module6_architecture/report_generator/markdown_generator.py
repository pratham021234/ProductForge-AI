from typing import Dict, Any
import json

def generate_markdown(blueprint: Dict[str, Any]) -> str:
    md = []
    
    # Title
    proj_name = blueprint.get('executive_summary', {}).get('project_name', 'Project')
    md.append(f"# Architecture Blueprint: {proj_name}\n")
    
    # Exec Summary
    md.append("## 1. Executive Summary\n")
    desc = blueprint.get('executive_summary', {}).get('description', '')
    if desc:
        md.append(f"{desc}\n")
        
    # Stack
    stack = blueprint.get('tech_stack', {})
    if stack:
        md.append("## 2. Technology Stack\n")
        
        frontend = stack.get('frontend', {})
        if frontend:
            md.append("### Frontend")
            md.append(f"- **Framework**: {frontend.get('framework', 'N/A')}")
            md.append(f"- **Styling**: {frontend.get('styling', 'N/A')}")
            md.append(f"- **State Mgmt**: {frontend.get('state_management', 'N/A')}\n")
            
        backend = stack.get('backend', {})
        if backend:
            md.append("### Backend")
            md.append(f"- **Framework**: {backend.get('framework', 'N/A')}")
            md.append(f"- **Language**: {backend.get('language', 'N/A')}\n")
            
        db = stack.get('database', {})
        if db:
            md.append("### Database")
            md.append(f"- **Primary DB**: {db.get('primary', 'N/A')}")
            md.append(f"- **ORM**: {db.get('orm', 'N/A')}\n")

    # System Arch
    sys = blueprint.get('system_architecture', {})
    if sys:
        md.append("## 3. System Architecture\n")
        mermaid = sys.get('mermaid', '')
        if mermaid:
            md.append("```mermaid")
            md.append(mermaid)
            md.append("```\n")

    # DB Schema
    db_schema = blueprint.get('database', {})
    if db_schema:
        md.append("## 4. Database Schema\n")
        sql = db_schema.get('sql', '')
        if sql:
            md.append("```sql")
            md.append(sql)
            md.append("```\n")
            
    # APIs
    apis = blueprint.get('apis', {})
    if apis:
        md.append("## 5. API Specification\n")
        endpoints = apis.get('endpoints', [])
        for ep in endpoints:
            md.append(f"### `{ep.get('method', 'GET')} {ep.get('path', '/')}`")
            md.append(f"{ep.get('description', '')}\n")
            
    # Infra
    infra = blueprint.get('infrastructure', {})
    if infra:
        md.append("## 6. Infrastructure & Deployment\n")
        md.append(f"**Recommended Profile**: {infra.get('profile', 'growth').capitalize()}")
        md.append(f"**Est. Monthly Cost**: ${infra.get('cost_min', 0)} - ${infra.get('cost_max', 0)}\n")
        
        services = infra.get('services', [])
        if services:
            md.append("### Provisioned Services")
            for s in services:
                # Handle overrides
                service_name = s.get('service', '')
                overrides = infra.get('user_overrides', {})
                category = s.get('category', '')
                if category in overrides:
                    service_name = f"{overrides[category]['service']} (User Overridden)"
                    
                md.append(f"- **{category.upper()}**: {service_name}")
                md.append(f"  *Reasoning*: {s.get('reasoning', '')}")
            md.append("")
            
        diagram = infra.get('diagram', '')
        if diagram:
            md.append("```mermaid")
            md.append(diagram)
            md.append("```\n")
            
    # Review
    review = blueprint.get('review', {})
    if review:
        md.append("## 7. Scalability & Security Review\n")
        md.append(f"**Overall Architecture Score**: {review.get('overall_score', 0)}/100\n")
        
        md.append("- Security: " + str(review.get('security_score', 0)))
        md.append("- Scalability: " + str(review.get('scalability_score', 0)))
        md.append("- Reliability: " + str(review.get('reliability_score', 0)))
        md.append("- Performance: " + str(review.get('performance_score', 0)))
        md.append("- Infrastructure: " + str(review.get('infrastructure_score', 0)))
        md.append("- AI Safety: " + str(review.get('ai_safety_score', 0)) + "\n")
        
        recs = review.get('recommendations', [])
        if recs:
            md.append("### Top Recommendations")
            for r in recs:
                md.append(f"- **[{r.get('priority', '').upper()}]** {r.get('title', '')}: {r.get('description', '')}")
                
    return "\n".join(md)
