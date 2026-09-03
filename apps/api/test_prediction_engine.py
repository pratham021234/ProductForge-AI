import sys
import os
import uuid
import logging
import asyncio

# Add apps/api to path
sys.path.insert(0, os.path.abspath("."))

from app.db.session import AsyncSessionLocal
from app.ml.schemas.prediction import PredictionRequest
from app.ml.services.prediction_service import PredictionService
from sqlalchemy.future import select

logging.basicConfig(level=logging.INFO)

async def test_prediction():
    async with AsyncSessionLocal() as db:
        from app.models.organization import Organization
        result = await db.execute(select(Organization))
        org = result.scalars().first()
        
        if not org:
            print("No organization found in DB. Creating a dummy org UUID.")
            org_id = uuid.uuid4()
        else:
            org_id = org.id

        request = PredictionRequest(
            industry="SaaS",
            market_size=5000000,
            competition_score=65,
            pricing_model="Subscription",
            target_users="B2B",
            team_size=4,
            funding_stage="Bootstrapped"
        )

        try:
            print("\n--- Running Prediction Engine ---")
            
            # Test predictor
            from app.ml.inference.predictor import Predictor
            from app.ml.inference.risk_engine import RiskEngine
            prob, conf = Predictor.predict(request)
            risk = RiskEngine.calculate_risk(prob)
            
            print(f"Prob: {prob}% | Conf: {conf}% | Risk: {risk}")
            
            if org:
                # Test DB Save
                response = await PredictionService.create_prediction(
                    db=db,
                    request=request,
                    organization_id=org_id,
                    user_id=uuid.uuid4()
                )
                print("\n--- DB Save Successful ---")
                print(f"Prediction ID: {response.id}")
                
                # Fetch history
                history = await PredictionService.get_history(db, org_id)
                print(f"Total history count for org: {history.total}")
                
                # Fetch details
                details = await PredictionService.get_prediction_detail(db, response.id, org_id)
                print(f"Saved Features count: {len(details.features)}")
                for f in details.features:
                    print(f"  - {f.feature_name}: {f.feature_value}")
                    
                # Rollback so we don't dirty the DB
                await db.rollback()
                print("Rolled back test data successfully.")

        except Exception as e:
            print(f"Prediction test failed: {str(e)}")
            import traceback
            traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_prediction())
