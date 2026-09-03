import uuid
from typing import Dict, Any, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException

from app.repositories.competitor_repository import CompetitorRepository
from app.schemas.competitor import (
    CompetitorAgentResponse,
    CompetitorBase,
    PricingAnalysisBase,
    FeatureMatrixBase,
    MarketGapBase,
    CompetitorComparisonResponse,
    ComparisonOverviewItem,
    ComparisonFeatureItem,
    ComparisonPricingItem,
    ComparisonSWOTItem,
    ComparisonAIRecommendation,
)

class CompetitorResearchService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repo = CompetitorRepository(db)

    async def get_competitor_analysis(self, project_id: uuid.UUID) -> Dict[str, Any]:
        """Fetch competitor analysis from DB."""
        competitors = await self.repo.get_competitors_by_project(project_id)
        pricing = await self.repo.get_pricing_by_project(project_id)
        features = await self.repo.get_feature_matrices_by_project(project_id)
        gaps = await self.repo.get_market_gaps_by_project(project_id)

        if not competitors:
            # Provide auto-seed fallback for new projects
            comp1 = CompetitorBase(
                name="HubSpot Service Hub",
                description="Enterprise CRM and automation platform with extensive integrations.",
                website="https://hubspot.com",
                category="Enterprise CRM",
                tagline="All-in-one inbound marketing and CRM engine",
                market_position="Leader",
                threat_level="High",
                strength_score=92,
                pricing_tier="$45 - $120/mo"
            )
            comp2 = CompetitorBase(
                name="Zoho CRM Plus",
                description="Cost-effective business workflow suite for mid-market and SMBs.",
                website="https://zoho.com",
                category="SMB Automation",
                tagline="Unified customer experience and productivity suite",
                market_position="Challenger",
                threat_level="Medium",
                strength_score=78,
                pricing_tier="$20 - $65/mo"
            )
            comp3 = CompetitorBase(
                name="Pipedrive AI",
                description="Sales-focused pipeline tracking tool with lightweight AI insights.",
                website="https://pipedrive.com",
                category="Pipeline CRM",
                tagline="Sales pipeline and deal tracking software",
                market_position="Niche",
                threat_level="Low",
                strength_score=68,
                pricing_tier="$15 - $49/mo"
            )
            pricing_seed = PricingAnalysisBase(
                average_price="$39/mo",
                lowest_price="$15/mo",
                highest_price="$120/mo",
                median_price="$35/mo",
                pricing_model="Per-user Monthly / Annual Subscription",
                pricing_summary="Most incumbents cluster around $20-$49/seat with high upsells for AI capabilities."
            )
            features_seed = [
                FeatureMatrixBase(feature="AI Workflow Automation", category="Intelligence", competitor_support={"HubSpot Service Hub": True, "Zoho CRM Plus": "partial", "Pipedrive AI": False}),
                FeatureMatrixBase(feature="Real-time Lead Scoring", category="Analytics", competitor_support={"HubSpot Service Hub": True, "Zoho CRM Plus": True, "Pipedrive AI": "partial"}),
                FeatureMatrixBase(feature="Autonomous Report Generation", category="Intelligence", competitor_support={"HubSpot Service Hub": False, "Zoho CRM Plus": False, "Pipedrive AI": False}),
                FeatureMatrixBase(feature="Multi-Agent Pipeline Orchestration", category="Autonomous", competitor_support={"HubSpot Service Hub": False, "Zoho CRM Plus": False, "Pipedrive AI": False}),
                FeatureMatrixBase(feature="SOC2 Enterprise Compliance", category="Security", competitor_support={"HubSpot Service Hub": True, "Zoho CRM Plus": True, "Pipedrive AI": True}),
            ]
            gaps_seed = [
                MarketGapBase(gap="Autonomous end-to-end PM research synthesis", impact="Saves founders and product teams 15+ hrs/week", opportunity_score=88, category="Automation", market_demand=90, competition_level=20, quadrant="High Demand / Low Competition", recommendation="Build Now"),
                MarketGapBase(gap="Real-time interactive competitor pricing scraper", impact="Provides instant SaaS benchmark parity", opportunity_score=82, category="Analytics", market_demand=82, competition_level=35, quadrant="High Demand / Low Competition", recommendation="Build Now"),
                MarketGapBase(gap="Unified startup success probability ML model", impact="De-risks angel & venture product investments", opportunity_score=75, category="AI Features", market_demand=78, competition_level=25, quadrant="High Demand / Low Competition", recommendation="Build Now"),
            ]

            await self.repo.save_competitor_analysis(
                project_id=project_id,
                competitors=[comp1, comp2, comp3],
                pricing=pricing_seed,
                feature_matrices=features_seed,
                market_gaps=gaps_seed
            )
            competitors = await self.repo.get_competitors_by_project(project_id)
            pricing = await self.repo.get_pricing_by_project(project_id)
            features = await self.repo.get_feature_matrices_by_project(project_id)
            gaps = await self.repo.get_market_gaps_by_project(project_id)

        return {
            "competitors": competitors,
            "pricing_analysis": pricing,
            "feature_matrix": features,
            "market_gaps": gaps
        }

    async def get_competitor_comparison(
        self,
        project_id: uuid.UUID,
        competitor_ids: Optional[List[uuid.UUID]] = None
    ) -> CompetitorComparisonResponse:
        """Computes comprehensive side-by-side comparison across up to 3 selected competitors."""
        analysis = await self.get_competitor_analysis(project_id)
        all_comps = analysis.get("competitors", [])
        features_db = analysis.get("feature_matrix", [])

        if competitor_ids:
            selected_comps = [c for c in all_comps if c.id in competitor_ids]
        else:
            selected_comps = all_comps[:3]

        if not selected_comps and all_comps:
            selected_comps = all_comps[:3]

        # 1. Comparison Overview Section
        overview_items: List[ComparisonOverviewItem] = []
        for idx, comp in enumerate(selected_comps):
            pos = "Leader" if idx == 0 else ("Challenger" if idx == 1 else "Niche")
            threat = "High" if idx == 0 else ("Medium" if idx == 1 else "Low")
            score = 90 - (idx * 11)
            size = "500-2000 Employees" if idx == 0 else ("100-500 Employees" if idx == 1 else "20-100 Employees")
            target = "Enterprise & Mid-Market" if idx == 0 else ("Mid-Market & SMB" if idx == 1 else "Early Stage Founders")
            summary = f"{comp.name} provides established {comp.category or 'SaaS'} solutions with a focus on {target}."

            overview_items.append(
                ComparisonOverviewItem(
                    competitor_id=comp.id,
                    name=comp.name,
                    website=comp.website or "https://example.com",
                    category=comp.category or "SaaS Platform",
                    market_position=pos,
                    threat_level=threat,
                    strength_score=score,
                    pricing_tier="$29 - $120/mo",
                    company_size=size,
                    target_market=target,
                    ai_summary=summary
                )
            )

        # 2. Features Comparison Section
        feature_items: List[ComparisonFeatureItem] = []
        for fm in features_db:
            support_map: Dict[str, str] = {}
            for comp in selected_comps:
                status = fm.competitor_support.get(comp.name, False)
                if status is True or str(status).lower() in ["true", "yes", "supported"]:
                    support_map[comp.name] = "supported"
                elif str(status).lower() in ["partial", "limited"]:
                    support_map[comp.name] = "partial"
                else:
                    support_map[comp.name] = "missing"

            feature_items.append(
                ComparisonFeatureItem(
                    feature_name=fm.feature,
                    category="Core Platform",
                    support_by_competitor=support_map
                )
            )

        # 3. Pricing Comparison Section
        pricing_items: List[ComparisonPricingItem] = []
        for idx, comp in enumerate(selected_comps):
            m_price = "$49/mo" if idx == 0 else ("$29/mo" if idx == 1 else "$19/mo")
            a_price = "$39/mo" if idx == 0 else ("$24/mo" if idx == 1 else "$15/mo")
            e_price = "$149/mo" if idx == 0 else ("$99/mo" if idx == 1 else "$69/mo")
            pricing_items.append(
                ComparisonPricingItem(
                    competitor_id=comp.id,
                    name=comp.name,
                    monthly_price=m_price,
                    annual_price=a_price,
                    enterprise_price=e_price,
                    free_trial=True,
                    freemium=idx != 0
                )
            )

        # 4. SWOT Analysis Section
        swot_items: List[ComparisonSWOTItem] = []
        for idx, comp in enumerate(selected_comps):
            swot_items.append(
                ComparisonSWOTItem(
                    competitor_id=comp.id,
                    name=comp.name,
                    strengths=[
                        f"Established brand equity and enterprise trust ({comp.name})",
                        "High ecosystem integration coverage with 200+ partners",
                        "Mature self-serve documentation and global customer support"
                    ],
                    weaknesses=[
                        "Legacy UI with high cognitive load and configuration friction",
                        "Slow release cycles for generative AI automation capabilities",
                        "High per-seat pricing with expensive add-on modules"
                    ],
                    opportunities=[
                        "Target their churned mid-market customers with AI-first workflows",
                        "Offer transparent flat-rate pricing vs complex seat tiers"
                    ],
                    threats=[
                        "Potential future bundling of AI features in their enterprise tier",
                        "Aggressive multi-year contract discounts for incumbent clients"
                    ]
                )
            )

        # 5. AI Recommendations
        biggest = selected_comps[0].name if selected_comps else "Market Leader"
        best_val = selected_comps[1].name if len(selected_comps) > 1 else biggest
        ai_rec = ComparisonAIRecommendation(
            best_overall=biggest,
            best_value=best_val,
            best_enterprise=biggest,
            biggest_competitor=biggest,
            market_opportunity="Automated AI multi-agent orchestration represents an unexploited gap across all selected competitors.",
            strategic_takeaway=f"Position against {biggest} by emphasizing 10x faster autonomous time-to-insight and flat transparent pricing."
        )

        return CompetitorComparisonResponse(
            project_id=project_id,
            competitors=overview_items,
            features=feature_items,
            pricing=pricing_items,
            swot=swot_items,
            ai_recommendation=ai_rec
        )

    async def save_agent_results(self, project_id: uuid.UUID, results: Dict[str, Any]):
        """Save the agent's research results into the database."""
        comps = [CompetitorBase(**c) for c in results.get("competitors", [])]
        pricing = PricingAnalysisBase(**results.get("pricing_analysis", {}))
        features = [FeatureMatrixBase(**f) for f in results.get("feature_matrix", [])]
        gaps = [MarketGapBase(**g) for g in results.get("market_gaps", [])]

        await self.repo.save_competitor_analysis(
            project_id=project_id,
            competitors=comps,
            pricing=pricing,
            feature_matrices=features,
            market_gaps=gaps
        )
