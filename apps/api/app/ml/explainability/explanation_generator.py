from typing import List, Tuple
from app.ml.schemas.explainability import FeatureFactor

class ExplanationGenerator:
    
    @staticmethod
    def generate_explanation(
        success_probability: float, 
        positive_factors: List[FeatureFactor], 
        negative_factors: List[FeatureFactor]
    ) -> Tuple[str, str, List[str]]:
        """
        Heuristic-based NLP generation for AI explanations.
        Returns (Executive Summary, Risk Analysis, Recommendations)
        """
        
        # 1. Executive Summary
        if success_probability > 70:
            summary = f"The startup demonstrates strong success characteristics compared to historical data, with a {success_probability:.1f}% success probability."
        elif success_probability > 40:
            summary = f"The startup has an average outlook with a {success_probability:.1f}% success probability. Addressing key risks can improve these odds."
        else:
            summary = f"The startup faces significant headwinds with a {success_probability:.1f}% success probability. Substantial strategic changes may be required."
            
        pos_names = [f.feature for f in positive_factors[:2]]
        if pos_names:
            summary += f" The prediction is primarily driven by positive indicators in {', '.join(pos_names)}."
            
        # 2. Risk Analysis
        if not negative_factors:
            risk_analysis = "No significant risk factors were detected based on the provided metrics."
        else:
            neg_names = [f.feature for f in negative_factors[:3]]
            risk_analysis = f"The primary risk factors holding back the success probability include challenges related to {', '.join(neg_names)}."
            
            if success_probability < 50:
                risk_analysis += " These factors significantly weigh down the model's confidence in long-term viability."
                
        # 3. Recommendations
        recommendations = []
        for factor in negative_factors[:3]:
            # Simple heuristic mapping
            if factor.feature == "Industry":
                recommendations.append("Consider pivoting or targeting a rapidly growing niche within your industry to bypass entrenched competitors.")
            elif factor.feature == "Market Size":
                recommendations.append("The Total Addressable Market (TAM) appears limited. Explore adjacent markets or expansion opportunities to increase potential upside.")
            elif factor.feature == "Competition":
                recommendations.append("Reduce competition risk by building stronger moats, acquiring IP, or hyper-targeting an underserved customer segment.")
            elif factor.feature == "Pricing Model":
                recommendations.append("Revisit your monetization strategy. Consider testing higher price points or recurring revenue models to improve unit economics.")
            elif factor.feature == "Target Users":
                recommendations.append("Refine your Ideal Customer Profile (ICP). Focusing on enterprise or high-LTV users may yield better margins.")
            elif factor.feature == "Team Size":
                recommendations.append("Expand team capabilities. Solopreneurs or very small teams often struggle to scale; consider bringing on specialized co-founders or key hires.")
            elif factor.feature == "Funding Stage":
                recommendations.append("Capital constraints are flagged as a risk. Prepare for a structured fundraise or prioritize reaching default-alive status quickly.")
            else:
                recommendations.append(f"Investigate ways to optimize {factor.feature} to improve your startup's baseline metrics.")
                
        if not recommendations:
            recommendations.append("Maintain current operational excellence and focus on execution, as no major systemic risks were flagged.")
            
        return summary, risk_analysis, recommendations
