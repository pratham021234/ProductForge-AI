from typing import Dict, Any

class MarkdownRenderer:
    @staticmethod
    def render_validation_report(json_data: Dict[str, Any], scores: Dict[str, Any] = None) -> str:
        md = []
        md.append("# ProductForge Validation Report\n")
        
        # Executive Summary
        exec_summary = json_data.get("executive_summary", {})
        md.append("## Executive Summary\n")
        md.append(f"**Overview:** {exec_summary.get('overview', '')}\n")
        md.append(f"**Key Opportunity:** {exec_summary.get('key_opportunity', '')}\n")
        md.append(f"**Biggest Risk:** {exec_summary.get('biggest_risk', '')}\n")
        md.append(f"**Recommended Next Action:** {exec_summary.get('recommended_next_action', '')}\n")
        
        # 1. Problem Analysis
        prob = json_data.get("problem_analysis", {})
        md.append("## 1. Problem Analysis\n")
        md.append("### Problem Statement\n")
        md.append(f"{prob.get('problem_statement', '')}\n")
        
        md.append("### Pain Points\n")
        for p in prob.get('pain_points', []):
            md.append(f"- {p}")
        md.append("\n")
            
        md.append("### Current Alternatives\n")
        for a in prob.get('current_alternatives', []):
            md.append(f"- {a}")
        md.append("\n")
            
        md.append("### Problem Severity Assessment\n")
        md.append(f"{prob.get('severity_assessment', '')}\n")
        
        # 2. Target Customer Analysis
        cust = json_data.get("target_customer_analysis", {})
        md.append("## 2. Target Customer Analysis\n")
        md.append("### Primary Target Customer\n")
        md.append(f"{cust.get('primary_customer', '')}\n")
        md.append("### Secondary Target Customer\n")
        md.append(f"{cust.get('secondary_customer', '')}\n")
        md.append("### Early Adopter Profile\n")
        md.append(f"{cust.get('early_adopter_profile', '')}\n")
        
        md.append("### Customer Needs\n")
        for n in cust.get('customer_needs', []):
            md.append(f"- {n}")
        md.append("\n")
        
        md.append("### Customer Pain Points\n")
        for p in cust.get('pain_points', []):
            md.append(f"- {p}")
        md.append("\n")
        
        md.append("### Buying Motivation\n")
        for m in cust.get('buying_motivation', []):
            md.append(f"- {m}")
        md.append("\n")
        
        md.append("### Adoption Barriers\n")
        for b in cust.get('adoption_barriers', []):
            md.append(f"- {b}")
        md.append("\n")
        
        # 3. Market Opportunity
        market = json_data.get("market_opportunity", {})
        md.append("## 3. Market Opportunity\n")
        md.append("### Market Attractiveness\n")
        md.append(f"{market.get('market_attractiveness', '')}\n")
        md.append("### Opportunity Assessment\n")
        md.append(f"{market.get('opportunity_assessment', '')}\n")
        md.append("### Competitive Intensity\n")
        md.append(f"{market.get('competitive_intensity', '')}\n")
        md.append("### Differentiation Opportunity\n")
        md.append(f"{market.get('differentiation_opportunity', '')}\n")
        
        # 4. Demand Indicators
        demand = json_data.get("demand_indicators", {})
        md.append("## 4. Demand Indicators\n")
        md.append("### Evidence\n")
        for e in demand.get('evidence', []):
            md.append(f"- {e}")
        md.append("\n")
        md.append("### Inferences\n")
        for i in demand.get('inferences', []):
            md.append(f"- {i}")
        md.append("\n")
        md.append("### Unknowns\n")
        for u in demand.get('unknowns', []):
            md.append(f"- {u}")
        md.append("\n")
            
        # 5. Challenges
        challenges = json_data.get("challenges", [])
        md.append("## 5. Challenges\n")
        for c in challenges:
            md.append(f"### {c.get('category', 'Risk')}\n")
            md.append(f"**Challenge:** {c.get('challenge', '')}\n")
            md.append(f"**Severity:** {c.get('severity', '')}\n")
            md.append(f"**Explanation:** {c.get('explanation', '')}\n")
            md.append(f"**Mitigation:** {c.get('mitigation', '')}\n")
            md.append("\n")
            
        # 6. Recommendations
        rec = json_data.get("recommendations", {})
        md.append("## 6. Recommendations\n")
        md.append("### Immediate Actions\n")
        for a in rec.get('immediate_actions', []):
            md.append(f"- {a}")
        md.append("\n")
        md.append("### Product Recommendations\n")
        for p in rec.get('product_recommendations', []):
            md.append(f"- {p}")
        md.append("\n")
        md.append("### Validation Recommendations\n")
        for v in rec.get('validation_recommendations', []):
            md.append(f"- {v}")
        md.append("\n")
        md.append("### Strategic Recommendation\n")
        md.append(f"{rec.get('strategic_recommendation', '')}\n")
        
        # Final Validation Summary
        if scores or "final_summary" in json_data:
            md.append("## Final Validation Summary\n")
            
            if scores:
                md.append("| Metric | Score |")
                md.append("|---|---:|")
                md.append(f"| Validation | {scores.get('overall_validation_score', 0):.1f}/100 |")
                md.append(f"| Pain | {scores.get('pain_score', 0):.1f}/10 |")
                md.append(f"| Market | {scores.get('market_score', 0):.1f}/10 |")
                md.append(f"| Opportunity | {scores.get('opportunity_score', 0):.1f}/10 |")
                md.append(f"| Risk | {scores.get('risk_score', 0):.1f}/10 |\n")
            
            final = json_data.get("final_summary", {})
            md.append("### Top Strengths\n")
            for s in final.get('top_strengths', []):
                md.append(f"- {s}")
            md.append("\n")
            
            md.append("### Top Risks\n")
            for r in final.get('top_risks', []):
                md.append(f"- {r}")
            md.append("\n")
            
            md.append("### Top Next Steps\n")
            for ns in final.get('top_next_steps', []):
                md.append(f"- {ns}")
            md.append("\n")
            
            if final.get("confidence_level"):
                md.append(f"**Confidence Level:** {final.get('confidence_level')}\n")
        
        return "\n".join(md)
