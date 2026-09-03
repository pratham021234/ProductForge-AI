import os
import joblib
import pandas as pd
from app.ml.features import FeatureEngineer

class MLInference:
    def __init__(self, model_path: str, scaler_path: str = None):
        self.model = joblib.load(model_path) if os.path.exists(model_path) else None
        self.engineer = FeatureEngineer()
        
        if scaler_path and os.path.exists(scaler_path):
            self.engineer.scaler = joblib.load(scaler_path)
            
    def predict(self, features: dict) -> dict:
        """
        Runs inference on raw features.
        Returns success probability and risk level.
        """
        if not self.model:
            # Fallback mock prediction if model is not trained/saved yet
            score = min(99.0, max(1.0, features.get('validation_score', 50) + features.get('market_score', 50) / 2))
            return {
                "success_probability": score,
                "confidence_score": 75.0,
                "risk_level": "Medium" if 40 < score < 70 else ("High" if score <= 40 else "Low")
            }

        df = pd.DataFrame([features])
        X_processed = self.engineer.process(df, fit=False)
        
        # Binary Classification prob
        probs = self.model.predict_proba(X_processed)
        success_prob = probs[0][1] * 100  # Convert to percentage
        
        risk_level = "High"
        if success_prob >= 70:
            risk_level = "Low"
        elif success_prob >= 40:
            risk_level = "Medium"
            
        # Feature importance heuristic for confidence score
        confidence = min(95.0, 50.0 + (success_prob / 3))
            
        return {
            "success_probability": round(success_prob, 2),
            "confidence_score": round(confidence, 2),
            "risk_level": risk_level
        }
