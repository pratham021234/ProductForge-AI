from typing import Dict, List, Tuple
from app.ml.schemas.explainability import FeatureFactor

class FeatureImportanceService:
    
    @staticmethod
    def process_impacts(impacts: Dict[str, float]) -> Tuple[List[FeatureFactor], List[FeatureFactor], List[FeatureFactor]]:
        """
        Sorts, normalizes, and groups the raw SHAP impacts into
        Global Importance, Positive Factors, and Negative Factors.
        """
        
        # Global Importance: absolute value, normalized to percentages summing to 100
        total_abs_impact = sum(abs(v) for v in impacts.values())
        
        global_importance = []
        positive_factors = []
        negative_factors = []
        
        for feature, impact in impacts.items():
            # Normalized importance percentage
            if total_abs_impact > 0:
                normalized_score = (abs(impact) / total_abs_impact) * 100.0
            else:
                normalized_score = 0.0
                
            direction = "positive" if impact > 0 else "negative" if impact < 0 else "neutral"
            
            factor = FeatureFactor(
                feature=feature,
                impact=impact,
                direction=direction
            )
            
            # For global importance, we often just store the normalized % impact
            global_factor = FeatureFactor(
                feature=feature,
                impact=normalized_score,
                direction=direction
            )
            global_importance.append(global_factor)
            
            if impact > 0:
                positive_factors.append(factor)
            elif impact < 0:
                negative_factors.append(factor)
                
        # Sort Global Importance descending by absolute impact (%)
        global_importance.sort(key=lambda x: x.impact, reverse=True)
        
        # Sort Positive Factors descending by positive impact
        positive_factors.sort(key=lambda x: x.impact, reverse=True)
        
        # Sort Negative Factors ascending by negative impact (most negative first)
        negative_factors.sort(key=lambda x: x.impact)
        
        # Return Top 5 for positive and negative
        return global_importance, positive_factors[:5], negative_factors[:5]
