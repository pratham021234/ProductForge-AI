import asyncio
import uuid
import sys
import os

sys.path.insert(0, os.path.abspath("."))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from sqlalchemy import select

from app.core.config import settings
from app.db.session import AsyncSessionLocal
from app.models.project import Project
from app.models.organization import Organization
from app.models.user import User
from app.models.idea_validation import IdeaValidation, ValidationReport
from app.models.competitor import CompetitorAnalysis, Competitor
from app.modules.customer_research.models import CustomerResearch, CustomerICP

from app.ml.services.integration_service import IntegrationService
from app.ml.inference.model_loader import model_loader

async def test_integration():
    model_loader.get_model()
    
    async with AsyncSessionLocal() as db:
        user_id = uuid.uuid4()
        org_id = uuid.uuid4()
        proj_id = uuid.uuid4()

        try:
            # 1. Setup Base Data
            user = User(
                id=user_id, 
                email=f"test_{user_id}@test.com", 
                password_hash="dummy", 
                first_name="Test", 
                last_name="User",
                preferences={}
            )
            db.add(user)
            await db.commit()

            org = Organization(id=org_id, name="Test Integration Org", slug=f"test-{org_id}", owner_id=user_id)
            db.add(org)
            await db.commit()

            project = Project(id=proj_id, organization_id=org_id, name="Test Integration Project", status="active")
            db.add(project)
            await db.commit()

            print(f"Created Dummy Project: {proj_id}")

            # 2. Setup Idea Validation
            val = IdeaValidation(project_id=proj_id, idea_title="AI CRM for Real Estate Agents", industry="Real Estate", country="India", customer_segment="Small Real Estate Teams")
            db.add(val)
            await db.commit()
            
            val_report = ValidationReport(validation_id=val.id, report_content="AI Generated Report", market_score=85, competition_score=40)
            db.add(val_report)
            
            # 3. Setup Competitor Analysis
            comp = CompetitorAnalysis(project_id=proj_id, industry="Real Estate", market="CRM")
            db.add(comp)
            await db.commit()
            
            comps = [
                Competitor(analysis_id=comp.id, name="Comp A"),
                Competitor(analysis_id=comp.id, name="Comp B"),
                Competitor(analysis_id=comp.id, name="Comp C")
            ]
            db.add_all(comps)
            
            # 4. Setup Customer ICP
            icp = CustomerICP(project_id=proj_id, company_size="1-10", monthly_budget="Low ($50-$200)")
            db.add(icp)
            
            await db.commit()
            print("Successfully populated mock Modules 1, 2, and 3.")
            
            print("\n--- Running Integration Prediction Service ---")
            
            # 5. Execute Integration Service
            prediction = await IntegrationService.run_integrated_prediction(
                db=db,
                project_id=proj_id,
                user_id=user_id,
                organization_id=org_id
            )
            
            print(f"\nIntegration Successful!")
            print(f"Prediction ID: {prediction.id}")
            print(f"Success Probability: {prediction.success_probability}%")
            print(f"Risk Level: {prediction.risk_level}")
            print(f"Confidence Score: {prediction.confidence_score}%")
            
            # 6. Check Extracted Features
            from app.ml.models import MLPredictionFeature
            features = await db.execute(select(MLPredictionFeature).where(MLPredictionFeature.prediction_id == prediction.id))
            feats = features.scalars().all()
            print("\nExtracted Features Mapping:")
            for f in feats:
                print(f"  {f.feature_name}: {f.feature_value}")

        except Exception as e:
            print(f"Test Failed: {e}")
            import traceback
            traceback.print_exc()
        finally:
            # Cleanup
            try:
                await db.delete(project)
                await db.delete(org)
                await db.delete(user)
                await db.commit()
                print("\nCleaned up mock project data.")
            except Exception as e:
                pass

if __name__ == "__main__":
    asyncio.run(test_integration())
