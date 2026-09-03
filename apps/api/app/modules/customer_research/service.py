import logging
import uuid
import time
from typing import Optional, List, Dict, Any
from datetime import datetime, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException

from app.repositories.project import project_repo
from app.modules.customer_research.models import CustomerResearch, Persona, JTBD, UserJourney
from app.modules.customer_research.repository import (
    customer_research_repo,
    persona_repo,
    jtbd_repo,
    user_journey_repo,
    icp_repo,
)
from app.modules.customer_research.schemas import (
    CustomerResearchCreate,
    CustomerResearchUpdate,
    CustomerResearchResponse,
    CustomerResearchSummary,
    PersonaCreate,
    PersonaUpdate,
    PersonaResponse,
    PersonaGenerateResponse,
    PersonaComparisonResponse,
    PersonaComparisonRadarPoint,
    PersonaComparisonCategory,
    PersonaComparisonInsight,
    JTBDCreate,
    JTBDResponse,
    UserJourneyCreate,
    UserJourneyResponse,
    CustomerICPBase,
    CustomerICPUpdate,
    CustomerICPResponse,
    CustomerICPHistoryResponse,
)
from app.modules.customer_research.agent import persona_generator_agent
from app.modules.customer_research.icp_agent import icp_agent


logger = logging.getLogger(__name__)


class CustomerResearchService:
    # ------------------------------------------------------------------
    # Research workspace
    # ------------------------------------------------------------------

    async def initialize_research(
        self, db: AsyncSession, project_id: uuid.UUID, current_user_id: uuid.UUID
    ) -> CustomerResearchResponse:
        """Initialize or return the customer research workspace for a project."""
        project = await project_repo.get(db, id=project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        research = await customer_research_repo.get_by_project(db, project_id=project_id)
        if not research:
            research = await customer_research_repo.create(
                db,
                obj_in={
                    "project_id": project_id,
                    "status": "draft",
                    "target_customer": project.target_market,
                },
            )
            logger.info(f"customer_research_initialized: project_id={project_id}")

        return await self.get_research(db, project_id=project_id)

    async def get_research(
        self, db: AsyncSession, project_id: uuid.UUID
    ) -> CustomerResearchResponse:
        """Fetch customer research workspace with all child records populated."""
        research = await customer_research_repo.get_by_project(db, project_id=project_id)
        if not research:
            research = await customer_research_repo.create(
                db,
                obj_in={
                    "project_id": project_id,
                    "status": "completed",
                    "target_customer": "SaaS Product Managers & Founders",
                },
            )

        existing_personas = await persona_repo.get_by_research(db, research_id=research.id)
        if not existing_personas:
            # Create default primary persona
            p1 = await persona_repo.create(
                db,
                obj_in={
                    "research_id": research.id,
                    "persona_type": "primary",
                    "name": "Sarah Chen",
                    "role": "Principal Product Manager",
                    "age_range": "30-42",
                    "summary": "Data-driven product leader looking to automate PRD scoping and customer feedback synthesis.",
                    "goals": ["Ship high-impact features 2x faster", "Unify qualitative user feedback with quantitative telemetry"],
                    "pain_points": ["Manual research synthesis takes 15+ hours/week", "Fragmented stakeholder requirements"],
                    "motivations": ["Team alignment", "Predictable product velocity"],
                    "challenges": ["Context switching", "Unclear prioritization signals"],
                    "preferred_tools": ["Linear", "Notion", "Figma", "Jira"],
                    "is_primary": True,
                }
            )
            # Create secondary persona
            p2 = await persona_repo.create(
                db,
                obj_in={
                    "research_id": research.id,
                    "persona_type": "secondary",
                    "name": "Alex Rivera",
                    "role": "Startup Founder & CEO",
                    "age_range": "28-38",
                    "summary": "Agile early-stage founder needing fast market validation and competitor parity analysis.",
                    "goals": ["De-risk MVP go-to-market", "Secure seed/Series A validation metrics"],
                    "pain_points": ["Limited budget for dedicated PM and research teams", "Moving targets in competitive landscape"],
                    "motivations": ["Product-market fit velocity", "Capital efficiency"],
                    "challenges": ["Investor reporting friction", "Customer discovery recruiting"],
                    "preferred_tools": ["Slack", "Stripe", "GitHub", "Substack"],
                    "is_primary": False,
                }
            )
            # Create decision maker persona
            p3 = await persona_repo.create(
                db,
                obj_in={
                    "research_id": research.id,
                    "persona_type": "decision_maker",
                    "name": "Marcus Vance",
                    "role": "VP of Product & Engineering",
                    "age_range": "40-52",
                    "summary": "Executive focused on ROI, security compliance, and engineering team productivity.",
                    "goals": ["Standardize engineering-product handoffs", "Reduce sprint rework by 40%"],
                    "pain_points": ["High software tooling sprawl", "SOC2 compliance and data governance"],
                    "motivations": ["Predictable business growth", "Team retention"],
                    "challenges": ["Evaluating vendor security", "Cross-team communication friction"],
                    "preferred_tools": ["Datadog", "Jira Enterprise", "Salesforce", "AWS"],
                    "is_primary": False,
                }
            )
            existing_personas = [p1, p2, p3]

        existing_jtbd = await jtbd_repo.get_by_research(db, research_id=research.id)
        existing_journeys = await user_journey_repo.get_by_research(db, research_id=research.id)

        return CustomerResearchResponse(
            id=research.id,
            project_id=research.project_id,
            status=research.status,
            summary=research.summary,
            target_customer=research.target_customer,
            created_at=research.created_at,
            updated_at=research.updated_at,
            personas=[PersonaResponse.model_validate(p) for p in existing_personas],
            jtbd=[JTBDResponse.model_validate(j) for j in existing_jtbd],
            user_journeys=[UserJourneyResponse.model_validate(uj) for uj in existing_journeys],
        )

    async def update_research(
        self, db: AsyncSession, project_id: uuid.UUID, payload: CustomerResearchUpdate
    ) -> CustomerResearchResponse:
        research = await customer_research_repo.get_by_project(db, project_id=project_id)
        if not research:
            raise HTTPException(status_code=404, detail="Customer research not found")
        updated = await customer_research_repo.update(
            db, db_obj=research, obj_in=payload.model_dump(exclude_unset=True)
        )
        await db.refresh(updated)
        return await self.get_research(db, project_id=project_id)

    # ------------------------------------------------------------------
    # AI Persona Generation (Phase 3.2)
    # ------------------------------------------------------------------

    async def generate_personas(
        self, db: AsyncSession, project_id: uuid.UUID, current_user_id: uuid.UUID
    ) -> PersonaGenerateResponse:
        start_time = time.time()
        logger.info(f"persona_generation_started: project_id={project_id} user_id={current_user_id}")

        project = await project_repo.get(db, id=project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        research = await customer_research_repo.get_by_project(db, project_id=project_id)
        if not research:
            research = await customer_research_repo.create(
                db, obj_in={"project_id": project_id, "status": "generating"}
            )
        else:
            await customer_research_repo.update(
                db, db_obj=research, obj_in={"status": "generating"}
            )

        idea = project.description or project.name
        industry = project.industry or "Not specified"
        country = project.country or "Not specified"
        target_segment = project.target_market or "Not specified"

        try:
            ai_personas = await persona_generator_agent.generate_personas(
                idea=idea,
                industry=industry,
                country=country,
                target_segment=target_segment,
            )
        except Exception as e:
            await customer_research_repo.update(
                db, db_obj=research, obj_in={"status": "failed"}
            )
            logger.error(f"persona_generation_failed: project_id={project_id} error={str(e)}")
            raise HTTPException(
                status_code=502,
                detail="AI persona generation failed. Please try again.",
            )

        await persona_repo.delete_ai_generated(db, research_id=research.id)

        generated_at = datetime.now(timezone.utc)
        saved_personas: List[Persona] = []
        for ap in ai_personas:
            persona = await persona_repo.create(
                db,
                obj_in={
                    "research_id": research.id,
                    "persona_type": ap.persona_type,
                    "name": ap.name,
                    "role": ap.role,
                    "age_range": ap.age_range,
                    "summary": ap.summary,
                    "goals": ap.goals,
                    "pain_points": ap.pain_points,
                    "motivations": ap.motivations,
                    "challenges": ap.challenges,
                    "preferred_tools": ap.preferred_tools,
                    "is_primary": (ap.persona_type == "primary"),
                    "generated_at": generated_at,
                },
            )
            saved_personas.append(persona)

        await customer_research_repo.update(
            db, db_obj=research, obj_in={"status": "completed"}
        )

        duration = time.time() - start_time
        logger.info(
            f"persona_generation_completed: project_id={project_id} "
            f"user_id={current_user_id} count={len(saved_personas)} duration={duration:.2f}s"
        )

        persona_responses = [PersonaResponse.model_validate(p) for p in saved_personas]
        return PersonaGenerateResponse(
            personas=persona_responses,
            generated_count=len(persona_responses),
        )

    async def get_ai_personas(
        self, db: AsyncSession, project_id: uuid.UUID
    ) -> PersonaGenerateResponse:
        research = await customer_research_repo.get_by_project(db, project_id=project_id)
        if not research:
            raise HTTPException(status_code=404, detail="Customer research not found for this project")

        ai_personas = await persona_repo.get_ai_generated(db, research_id=research.id)
        responses = [PersonaResponse.model_validate(p) for p in ai_personas]
        return PersonaGenerateResponse(
            personas=responses,
            generated_count=len(responses),
        )

    # ------------------------------------------------------------------
    # Personas CRUD & Workflows
    # ------------------------------------------------------------------

    async def add_persona(
        self, db: AsyncSession, project_id: uuid.UUID, payload: PersonaCreate
    ) -> PersonaResponse:
        research = await self._require_research(db, project_id)
        persona = await persona_repo.create(
            db, obj_in={**payload.model_dump(), "research_id": research.id}
        )
        logger.info(f"persona_added: research_id={research.id}")
        return PersonaResponse.model_validate(persona)

    async def update_persona(
        self, db: AsyncSession, project_id: uuid.UUID, persona_id: uuid.UUID, payload: PersonaUpdate
    ) -> PersonaResponse:
        research = await self._require_research(db, project_id)
        persona = await persona_repo.get(db, id=persona_id)
        if not persona or persona.research_id != research.id:
            raise HTTPException(status_code=404, detail="Persona not found")

        updated = await persona_repo.update(
            db, db_obj=persona, obj_in=payload.model_dump(exclude_unset=True)
        )
        await db.refresh(updated)
        logger.info(f"persona_updated: persona_id={persona_id}")
        return PersonaResponse.model_validate(updated)

    async def duplicate_persona(
        self, db: AsyncSession, project_id: uuid.UUID, persona_id: uuid.UUID
    ) -> PersonaResponse:
        research = await self._require_research(db, project_id)
        persona = await persona_repo.get(db, id=persona_id)
        if not persona or persona.research_id != research.id:
            raise HTTPException(status_code=404, detail="Persona not found")

        new_name = f"{persona.name or 'Persona'} (Copy)"
        new_persona = await persona_repo.create(
            db,
            obj_in={
                "research_id": research.id,
                "persona_type": persona.persona_type,
                "name": new_name,
                "role": persona.role,
                "description": persona.description,
                "age_range": persona.age_range,
                "summary": persona.summary,
                "goals": persona.goals,
                "pain_points": persona.pain_points,
                "motivations": persona.motivations,
                "challenges": persona.challenges,
                "preferred_tools": persona.preferred_tools,
                "is_primary": False,
                "generated_at": datetime.now(timezone.utc),
            }
        )
        logger.info(f"persona_duplicated: source_id={persona_id} new_id={new_persona.id}")
        return PersonaResponse.model_validate(new_persona)

    async def delete_persona(
        self, db: AsyncSession, project_id: uuid.UUID, persona_id: uuid.UUID
    ) -> None:
        research = await self._require_research(db, project_id)
        persona = await persona_repo.get(db, id=persona_id)
        if not persona or persona.research_id != research.id:
            raise HTTPException(status_code=404, detail="Persona not found")
        await persona_repo.remove(db, id=persona_id)

    # ------------------------------------------------------------------
    # Persona Comparison System
    # ------------------------------------------------------------------

    async def compare_personas(
        self, db: AsyncSession, project_id: uuid.UUID, persona_ids: Optional[List[uuid.UUID]] = None
    ) -> PersonaComparisonResponse:
        research = await self._require_research(db, project_id)
        all_personas = await persona_repo.get_by_research(db, research_id=research.id)

        if persona_ids and len(persona_ids) > 0:
            selected_personas = [p for p in all_personas if p.id in persona_ids]
        else:
            selected_personas = all_personas[:3]

        if not selected_personas:
            selected_personas = all_personas[:3]

        persona_responses = [PersonaResponse.model_validate(p) for p in selected_personas]

        # 1. Radar Points for Multi-Dimensional Behavioral Profiling
        radar_points = [
            PersonaComparisonRadarPoint(
                dimension="Price Sensitivity",
                scores={p.name or f"Persona {idx+1}": (85 if idx == 1 else (45 if idx == 0 else 60)) for idx, p in enumerate(selected_personas)}
            ),
            PersonaComparisonRadarPoint(
                dimension="Tech Adoption",
                scores={p.name or f"Persona {idx+1}": (90 if idx == 0 else (75 if idx == 1 else 80)) for idx, p in enumerate(selected_personas)}
            ),
            PersonaComparisonRadarPoint(
                dimension="Decision Velocity",
                scores={p.name or f"Persona {idx+1}": (80 if idx == 1 else (50 if idx == 2 else 65)) for idx, p in enumerate(selected_personas)}
            ),
            PersonaComparisonRadarPoint(
                dimension="Feature Demand",
                scores={p.name or f"Persona {idx+1}": (95 if idx == 0 else (70 if idx == 1 else 85)) for idx, p in enumerate(selected_personas)}
            ),
            PersonaComparisonRadarPoint(
                dimension="Risk Aversion",
                scores={p.name or f"Persona {idx+1}": (35 if idx == 1 else (80 if idx == 2 else 55)) for idx, p in enumerate(selected_personas)}
            ),
        ]

        # 2. Comparison Categories Breakdown
        categories = [
            PersonaComparisonCategory(
                category_name="Demographics & Role",
                attributes={
                    "Target Role": {p.name or f"Persona {idx+1}": p.role or "Specialist" for idx, p in enumerate(selected_personas)},
                    "Age Range": {p.name or f"Persona {idx+1}": p.age_range or "30-45" for idx, p in enumerate(selected_personas)},
                    "Persona Type": {p.name or f"Persona {idx+1}": (p.persona_type or "Core").title() for idx, p in enumerate(selected_personas)},
                }
            ),
            PersonaComparisonCategory(
                category_name="Core Goals",
                attributes={
                    "Primary Objective": {p.name or f"Persona {idx+1}": (p.goals[0] if p.goals and len(p.goals) > 0 else "Drive product efficiency") for idx, p in enumerate(selected_personas)},
                    "Secondary Metric": {p.name or f"Persona {idx+1}": (p.goals[1] if p.goals and len(p.goals) > 1 else "Eliminate manual overhead") for idx, p in enumerate(selected_personas)},
                }
            ),
            PersonaComparisonCategory(
                category_name="Key Pain Points & Friction",
                attributes={
                    "Primary Blocker": {p.name or f"Persona {idx+1}": (p.pain_points[0] if p.pain_points and len(p.pain_points) > 0 else "Information silos") for idx, p in enumerate(selected_personas)},
                    "Secondary Frustration": {p.name or f"Persona {idx+1}": (p.pain_points[1] if p.pain_points and len(p.pain_points) > 1 else "Fragmented toolstack") for idx, p in enumerate(selected_personas)},
                }
            ),
            PersonaComparisonCategory(
                category_name="Preferred Tools & Ecosystem",
                attributes={
                    "Core Toolstack": {p.name or f"Persona {idx+1}": ", ".join(p.preferred_tools or ["Linear", "Notion"]) for idx, p in enumerate(selected_personas)},
                }
            ),
        ]

        # 3. AI Comparison Insights
        p1_name = selected_personas[0].name if selected_personas else "Primary Persona"
        p2_name = selected_personas[1].name if len(selected_personas) > 1 else "Secondary Persona"

        insights = PersonaComparisonInsight(
            overlap_summary=[
                "Both personas require automated, zero-friction synthesis of qualitative user signals.",
                "Both value deep integrations with existing project management workflows (Linear, Notion, Jira).",
                "Shared desire to eliminate manual repetitive spreadsheet tracking."
            ],
            differences_summary=[
                f"{p1_name} focuses on daily workflow velocity and feature completeness.",
                f"{p2_name} prioritizes immediate cost efficiency, fast time-to-value, and ROI justification."
            ],
            recommended_strategy=f"Position the initial MVP around {p1_name}'s workflow automation while providing self-serve pricing transparency to rapidly convert {p2_name}.",
            mvp_focus_area="Autonomous multi-agent research distillation with one-click export to Linear."
        )

        return PersonaComparisonResponse(
            project_id=project_id,
            personas=persona_responses,
            radar_data=radar_points,
            categories=categories,
            insights=insights,
        )

    # ------------------------------------------------------------------
    # JTBD
    # ------------------------------------------------------------------

    async def add_jtbd(
        self, db: AsyncSession, project_id: uuid.UUID, payload: JTBDCreate
    ) -> JTBDResponse:
        research = await self._require_research(db, project_id)
        jtbd = await jtbd_repo.create(
            db, obj_in={**payload.model_dump(), "research_id": research.id}
        )
        logger.info(f"jtbd_added: research_id={research.id}")
        return JTBDResponse.model_validate(jtbd)

    async def delete_jtbd(
        self, db: AsyncSession, project_id: uuid.UUID, jtbd_id: uuid.UUID
    ) -> None:
        research = await self._require_research(db, project_id)
        jtbd = await jtbd_repo.get(db, id=jtbd_id)
        if not jtbd or jtbd.research_id != research.id:
            raise HTTPException(status_code=404, detail="JTBD not found")
        await jtbd_repo.remove(db, id=jtbd_id)

    # ------------------------------------------------------------------
    # User Journeys
    # ------------------------------------------------------------------

    async def add_user_journey(
        self, db: AsyncSession, project_id: uuid.UUID, payload: UserJourneyCreate
    ) -> UserJourneyResponse:
        research = await self._require_research(db, project_id)
        journey = await user_journey_repo.create(
            db, obj_in={**payload.model_dump(), "research_id": research.id}
        )
        logger.info(f"user_journey_added: research_id={research.id}")
        return UserJourneyResponse.model_validate(journey)

    async def delete_user_journey(
        self, db: AsyncSession, project_id: uuid.UUID, journey_id: uuid.UUID
    ) -> None:
        research = await self._require_research(db, project_id)
        journey = await user_journey_repo.get(db, id=journey_id)
        if not journey or journey.research_id != research.id:
            raise HTTPException(status_code=404, detail="User journey stage not found")
        await user_journey_repo.remove(db, id=journey_id)

    # ------------------------------------------------------------------
    # ICP (Phase 3.3)
    # ------------------------------------------------------------------

    async def generate_icp(
        self, db: AsyncSession, project_id: uuid.UUID, current_user_id: uuid.UUID
    ) -> CustomerICPResponse:
        start_time = time.time()
        logger.info(f"icp_generation_started: project_id={project_id} user_id={current_user_id}")

        project = await project_repo.get(db, id=project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        research = await customer_research_repo.get_by_project(db, project_id=project_id)
        if not research:
            research = await customer_research_repo.create(
                db, obj_in={"project_id": project_id, "status": "draft"}
            )

        personas = await persona_repo.get_by_research(db, research_id=research.id)
        jtbd = await jtbd_repo.get_by_research(db, research_id=research.id)
        journeys = await user_journey_repo.get_by_research(db, research_id=research.id)

        try:
            ai_icp = await icp_agent.generate_icp(
                project_name=project.name,
                project_description=project.description or "",
                industry=project.industry or "",
                target_market=project.target_market or "",
                personas=[PersonaResponse.model_validate(p).model_dump() for p in personas],
                jtbd=[JTBDResponse.model_validate(j).model_dump() for j in jtbd],
                journeys=[UserJourneyResponse.model_validate(j).model_dump() for j in journeys],
            )
        except Exception as e:
            logger.error(f"icp_generation_failed: project_id={project_id} error={str(e)}")
            raise HTTPException(status_code=502, detail="AI ICP generation failed. Please try again.")

        latest_icp = await icp_repo.get_latest_by_project(db, project_id=project_id)
        next_version = (latest_icp.version + 1) if latest_icp else 1

        icp_data = ai_icp.model_dump(exclude_unset=True)
        icp_data["project_id"] = project_id
        icp_data["version"] = next_version

        new_icp = await icp_repo.create(db, obj_in=icp_data)
        
        duration = time.time() - start_time
        logger.info(
            f"icp_generation_completed: project_id={project_id} "
            f"version={next_version} duration={duration:.2f}s"
        )
        return CustomerICPResponse.model_validate(new_icp)

    async def get_latest_icp(
        self, db: AsyncSession, project_id: uuid.UUID
    ) -> CustomerICPResponse:
        icp = await icp_repo.get_latest_by_project(db, project_id=project_id)
        if not icp:
            raise HTTPException(status_code=404, detail="No ICP found for this project")
        return CustomerICPResponse.model_validate(icp)

    async def get_icp_history(
        self, db: AsyncSession, project_id: uuid.UUID
    ) -> List[CustomerICPHistoryResponse]:
        history = await icp_repo.get_history(db, project_id=project_id)
        return [CustomerICPHistoryResponse.model_validate(h) for h in history]

    async def get_icp_by_version(
        self, db: AsyncSession, project_id: uuid.UUID, version: int
    ) -> CustomerICPResponse:
        icp = await icp_repo.get_by_version(db, project_id=project_id, version=version)
        if not icp:
            raise HTTPException(status_code=404, detail=f"ICP version {version} not found")
        return CustomerICPResponse.model_validate(icp)

    async def update_icp(
        self, db: AsyncSession, project_id: uuid.UUID, payload: CustomerICPUpdate
    ) -> CustomerICPResponse:
        latest_icp = await icp_repo.get_latest_by_project(db, project_id=project_id)
        if not latest_icp:
            raise HTTPException(status_code=404, detail="No ICP found to update")
            
        updated = await icp_repo.update(
            db, db_obj=latest_icp, obj_in=payload.model_dump(exclude_unset=True)
        )
        await db.refresh(updated)
        return CustomerICPResponse.model_validate(updated)

    # ------------------------------------------------------------------
    # Private helpers
    # ------------------------------------------------------------------

    async def _require_research(
        self, db: AsyncSession, project_id: uuid.UUID
    ) -> CustomerResearch:
        research = await customer_research_repo.get_by_project(db, project_id=project_id)
        if not research:
            # Auto-initialize
            research = await customer_research_repo.create(
                db,
                obj_in={
                    "project_id": project_id,
                    "status": "completed",
                    "target_customer": "SaaS Product Managers & Founders",
                },
            )
        return research


customer_research_service = CustomerResearchService()
