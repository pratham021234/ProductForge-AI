import sys
import os
import uuid

# Add apps/api to path
sys.path.insert(0, os.path.abspath("."))

from app.ml.schemas.prediction import PredictionRequest
from app.ml.explainability.shap_engine import ShapEngine
from app.ml.explainability.feature_importance import FeatureImportanceService
from app.ml.explainability.explanation_generator import ExplanationGenerator
from app.ml.inference.model_loader import model_loader

def test_explainability_logic():
    # 1. Ensure model is loaded
    model_loader.get_model()

    # 2. Mock a Prediction Request
    pred_req = PredictionRequest(
        industry="SaaS",
        market_size=5000000000,
        competition_score=30,
        pricing_model="Subscription",
        target_users="B2B",
        team_size=5,
        funding_stage="Seed"
    )
    
    print("--- 1. Calculating SHAP Values ---")
    raw_impacts = ShapEngine.calculate_shap_values(pred_req)
    for feat, val in raw_impacts.items():
        print(f"{feat}: {val:.4f}")
        
    print("\n--- 2. Processing Feature Importance ---")
    global_imp, pos_factors, neg_factors = FeatureImportanceService.process_impacts(raw_impacts)
    print(f"Global Importance (Top 3): {[f.feature + ' (' + str(round(f.impact, 1)) + '%)' for f in global_imp[:3]]}")
    print(f"Positive Factors: {[f.feature for f in pos_factors]}")
    print(f"Negative Factors: {[f.feature for f in neg_factors]}")
    
    print("\n--- 3. Generating AI Explanation ---")
    summary, risk, recommendations = ExplanationGenerator.generate_explanation(
        success_probability=72.5,
        positive_factors=pos_factors,
        negative_factors=neg_factors
    )
    
    print("\n[Executive Summary]")
    print(summary)
    
    print("\n[Risk Analysis]")
    print(risk)
    
    print("\n[Recommendations]")
    for r in recommendations:
        print(f"- {r}")

    print("\nTEST PASSED: ML Explainability Engine works end-to-end!")

if __name__ == "__main__":
    test_explainability_logic()
