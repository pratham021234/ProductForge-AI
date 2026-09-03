import json
import logging
import uuid
from typing import Dict, Any, List
import google.generativeai as genai
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
import statistics

from app.core.config import settings
from app.repositories.project import project_repo
from app.repositories.competitor import competitor_repo, competitor_analysis_repo
from app.modules.pricing.repository import competitor_pricing_repo, pricing_analysis_repo, pricing_snapshot_repo
from app.modules.pricing.models import CompetitorPricing, PricingAnalysis, PricingSnapshot
from app.modules.pricing.prompts import PRICING_AGENT_PROMPT

logger = logging.getLogger(__name__)

class PricingAgent:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.model_name = settings.GEMINI_MODEL
        if self.api_key:
            genai.configure(api_key=self.api_key)
            self.genai = genai
        else:
            self.genai = None

    async def generate_pricing(self, project_idea: str, competitors: List[Dict[str, Any]]) -> Dict[str, Any]:
        competitors_json = json.dumps(competitors, indent=2)
        prompt = PRICING_AGENT_PROMPT.format(project_idea=project_idea, competitors_json=competitors_json)
        
        if not self.genai or not self.api_key:
            logger.warning("Gemini API key missing, returning mock pricing intelligence.")
            return {
                "competitor_pricing": [
                    {
                        "competitor_id": c["id"],
                        "plan_name": "Pro Plan",
                        "pricing_model": "Per User",
                        "monthly_price": 49.0,
                        "annual_price": 490.0,
                        "free_trial": True,
                        "freemium": False,
                        "target_segment": "Mid Market"
                    } for c in competitors
                ],
                "insights": {
                    "pricing_summary": "Most competitors charge a premium subscription averaging $49 per user.",
                    "market_position": "Consider introducing a freemium tier to rapidly acquire users against these established mid-market players."
                }
            }

        try:
            model = self.genai.GenerativeModel(
                model_name=self.model_name,
                generation_config={"response_mime_type": "application/json"}
            )
            response = await model.generate_content_async(prompt)
            result_text = response.text
            if result_text.startswith("```json"):
                result_text = result_text.replace("```json\n", "").replace("```", "").strip()
            return json.loads(result_text)
        except Exception as e:
            logger.error(f"Gemini AI error in pricing intelligence: {str(e)}")
            raise e

class PricingService:
    def __init__(self):
        self.agent = PricingAgent()

    async def _calculate_benchmarks(self, pricing_data: List[CompetitorPricing]) -> Dict[str, float]:
        prices = [p.monthly_price for p in pricing_data if p.monthly_price is not None]
        if not prices:
            return {"lowest": None, "highest": None, "average": None, "median": None}
            
        return {
            "lowest": min(prices),
            "highest": max(prices),
            "average": round(sum(prices) / len(prices), 2),
            "median": round(statistics.median(prices), 2)
        }

    async def generate_pricing_intelligence(self, db: AsyncSession, project_id: uuid.UUID) -> dict:
        project = await project_repo.get(db, id=project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        analysis = await competitor_analysis_repo.get_by_project(db, project_id=project_id)
        if not analysis:
            raise HTTPException(status_code=404, detail="No competitors analyzed for this project")

        competitors = await competitor_repo.get_by_analysis(db, analysis_id=analysis.id)
        if not competitors:
            raise HTTPException(status_code=400, detail="Competitor list is empty. Add competitors first.")

        competitors_data = []
        for comp in competitors:
            competitors_data.append({
                "id": str(comp.id),
                "name": comp.name,
                "description": comp.description,
            })

        try:
            ai_result = await self.agent.generate_pricing(project.description or project.name, competitors_data)
        except Exception:
            raise HTTPException(status_code=502, detail="AI pricing generation failed")

        # Clean existing project pricing data
        await competitor_pricing_repo.delete_by_project(db, project_id=project_id)
        
        # We also need to delete existing analysis if exists (or update)
        existing_analysis = await pricing_analysis_repo.get_by_project(db, project_id=project_id)
        if existing_analysis:
            await db.delete(existing_analysis)
            await db.flush()

        pricing_list = []
        for p_data in ai_result.get("competitor_pricing", []):
            try:
                c_uuid = uuid.UUID(p_data["competitor_id"])
                cp = CompetitorPricing(
                    project_id=project_id,
                    competitor_id=c_uuid,
                    plan_name=p_data.get("plan_name", "Standard"),
                    pricing_model=p_data.get("pricing_model"),
                    monthly_price=p_data.get("monthly_price"),
                    annual_price=p_data.get("annual_price"),
                    free_trial=p_data.get("free_trial", False),
                    freemium=p_data.get("freemium", False),
                    target_segment=p_data.get("target_segment", "Mid Market")
                )
                db.add(cp)
                pricing_list.append(cp)

                # Store snapshot for trends
                snapshot = PricingSnapshot(
                    competitor_id=c_uuid,
                    monthly_price=cp.monthly_price,
                    annual_price=cp.annual_price,
                    notes=f"AI Generated - {cp.plan_name}"
                )
                db.add(snapshot)
            except Exception:
                pass
        
        await db.flush()

        # Calculate exact numeric benchmarks natively
        benchmarks = await self._calculate_benchmarks(pricing_list)
        insights = ai_result.get("insights", {})

        p_analysis = PricingAnalysis(
            project_id=project_id,
            lowest_price=benchmarks["lowest"],
            highest_price=benchmarks["highest"],
            average_price=benchmarks["average"],
            median_price=benchmarks["median"],
            pricing_summary=insights.get("pricing_summary"),
            market_position=insights.get("market_position")
        )
        db.add(p_analysis)
        
        await db.commit()
        return await self.get_pricing_report(db, project_id)

    async def get_pricing_report(self, db: AsyncSession, project_id: uuid.UUID) -> dict:
        analysis = await pricing_analysis_repo.get_by_project(db, project_id)
        comps_pricing = await competitor_pricing_repo.get_by_project(db, project_id)
        
        return {
            "analysis": analysis,
            "competitor_pricing": comps_pricing
        }

    async def get_pricing_history(self, db: AsyncSession, project_id: uuid.UUID) -> List[PricingSnapshot]:
        analysis = await competitor_analysis_repo.get_by_project(db, project_id=project_id)
        if not analysis:
            return []
        competitors = await competitor_repo.get_by_analysis(db, analysis_id=analysis.id)
        
        history = []
        for comp in competitors:
            snaps = await pricing_snapshot_repo.get_by_competitor(db, comp.id)
            history.extend(snaps)
            
        # Sort history globally by date
        history.sort(key=lambda x: x.snapshot_date, reverse=True)
        return history

pricing_service = PricingService()
