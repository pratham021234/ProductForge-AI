import uuid
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import delete

from app.models.persona import Persona, ICP, JTBD, UserJourney
from app.schemas.persona import PersonaBase, ICPBase, JTBDBase, UserJourneyBase

class PersonaRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_personas_by_project(self, project_id: uuid.UUID) -> List[Persona]:
        stmt = select(Persona).where(Persona.project_id == project_id)
        result = await self.db.execute(stmt)
        return result.scalars().all()

    async def get_icp_by_project(self, project_id: uuid.UUID) -> Optional[ICP]:
        stmt = select(ICP).where(ICP.project_id == project_id)
        result = await self.db.execute(stmt)
        return result.scalars().first()

    async def get_jtbds_by_project(self, project_id: uuid.UUID) -> List[JTBD]:
        stmt = select(JTBD).where(JTBD.project_id == project_id)
        result = await self.db.execute(stmt)
        return result.scalars().all()

    async def get_user_journeys_by_project(self, project_id: uuid.UUID) -> List[UserJourney]:
        stmt = select(UserJourney).where(UserJourney.project_id == project_id)
        result = await self.db.execute(stmt)
        return result.scalars().all()

    async def save_persona_analysis(
        self,
        project_id: uuid.UUID,
        personas: List[PersonaBase],
        icp: ICPBase,
        jtbds: List[JTBDBase],
        user_journeys: List[UserJourneyBase]
    ):
        # 1. Delete existing (clean slate)
        await self.db.execute(delete(Persona).where(Persona.project_id == project_id))
        await self.db.execute(delete(ICP).where(ICP.project_id == project_id))
        await self.db.execute(delete(JTBD).where(JTBD.project_id == project_id))
        await self.db.execute(delete(UserJourney).where(UserJourney.project_id == project_id))

        # 2. Insert new
        for p in personas:
            db_p = Persona(
                project_id=project_id,
                name=p.name,
                age_range=p.age_range,
                role=p.role,
                goals=p.goals,
                pain_points=p.pain_points,
                tools_used=p.tools_used,
                buying_motivations=p.buying_motivations
            )
            self.db.add(db_p)

        db_icp = ICP(
            project_id=project_id,
            title=icp.title,
            company_size=icp.company_size,
            industry=icp.industry,
            location=icp.location,
            budget=icp.budget,
            goals=icp.goals,
            pain_points=icp.pain_points
        )
        self.db.add(db_icp)

        for j in jtbds:
            db_j = JTBD(
                project_id=project_id,
                job=j.job,
                context=j.context,
                desired_outcome=j.desired_outcome
            )
            self.db.add(db_j)

        for uj in user_journeys:
            db_uj = UserJourney(
                project_id=project_id,
                stage=uj.stage,
                goal=uj.goal,
                pain_points=uj.pain_points,
                opportunities=uj.opportunities
            )
            self.db.add(db_uj)

        await self.db.commit()
