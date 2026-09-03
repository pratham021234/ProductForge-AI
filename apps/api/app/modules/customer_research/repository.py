from typing import Optional, List
from uuid import UUID
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.base import CRUDBase
from app.modules.customer_research.models import CustomerResearch, Persona, JTBD, UserJourney, CustomerICP


class CRUDCustomerResearch(CRUDBase[CustomerResearch]):
    async def get_by_project(
        self, db: AsyncSession, project_id: UUID
    ) -> Optional[CustomerResearch]:
        result = await db.execute(
            select(CustomerResearch)
            .options(
                selectinload(CustomerResearch.personas),
                selectinload(CustomerResearch.jtbd),
                selectinload(CustomerResearch.user_journeys),
            )
            .filter(CustomerResearch.project_id == project_id)
        )
        return result.scalars().first()

    async def get_with_children(
        self, db: AsyncSession, research_id: UUID
    ) -> Optional[CustomerResearch]:
        result = await db.execute(
            select(CustomerResearch)
            .options(
                selectinload(CustomerResearch.personas),
                selectinload(CustomerResearch.jtbd),
                selectinload(CustomerResearch.user_journeys),
            )
            .filter(CustomerResearch.id == research_id)
        )
        return result.scalars().first()

    async def get_counts(self, db: AsyncSession, research_id: UUID):
        """Return (persona_count, jtbd_count, journey_count) for a research record."""
        persona_count = (
            await db.execute(
                select(func.count()).where(Persona.research_id == research_id)
            )
        ).scalar() or 0
        jtbd_count = (
            await db.execute(
                select(func.count()).where(JTBD.research_id == research_id)
            )
        ).scalar() or 0
        journey_count = (
            await db.execute(
                select(func.count()).where(UserJourney.research_id == research_id)
            )
        ).scalar() or 0
        return persona_count, jtbd_count, journey_count


class CRUDPersona(CRUDBase[Persona]):
    async def get_by_research(self, db: AsyncSession, research_id: UUID) -> List[Persona]:
        result = await db.execute(
            select(Persona).filter(Persona.research_id == research_id)
        )
        return list(result.scalars().all())

    async def get_by_type(self, db: AsyncSession, research_id: UUID, persona_type: str) -> Optional[Persona]:
        """Get the current AI-generated persona by type for a research workspace."""
        result = await db.execute(
            select(Persona)
            .filter(Persona.research_id == research_id, Persona.persona_type == persona_type)
        )
        return result.scalars().first()

    async def get_ai_generated(self, db: AsyncSession, research_id: UUID) -> List[Persona]:
        """Return all AI-generated personas (those with a persona_type set)."""
        result = await db.execute(
            select(Persona)
            .filter(Persona.research_id == research_id, Persona.persona_type.isnot(None))
        )
        return list(result.scalars().all())

    async def delete_ai_generated(self, db: AsyncSession, research_id: UUID) -> None:
        """Delete existing AI-generated personas before regenerating."""
        existing = await self.get_ai_generated(db, research_id)
        for p in existing:
            await db.delete(p)
        await db.flush()


class CRUDJtbd(CRUDBase[JTBD]):
    async def get_by_research(self, db: AsyncSession, research_id: UUID) -> List[JTBD]:
        result = await db.execute(
            select(JTBD).filter(JTBD.research_id == research_id)
        )
        return list(result.scalars().all())


class CRUDUserJourney(CRUDBase[UserJourney]):
    async def get_by_research(self, db: AsyncSession, research_id: UUID) -> List[UserJourney]:
        result = await db.execute(
            select(UserJourney)
            .filter(UserJourney.research_id == research_id)
            .order_by(UserJourney.stage_order)
        )
        return list(result.scalars().all())


customer_research_repo = CRUDCustomerResearch(CustomerResearch)
persona_repo = CRUDPersona(Persona)
jtbd_repo = CRUDJtbd(JTBD)
user_journey_repo = CRUDUserJourney(UserJourney)


class CRUDCustomerICP(CRUDBase[CustomerICP]):
    async def get_latest_by_project(self, db: AsyncSession, project_id: UUID) -> Optional[CustomerICP]:
        """Get the latest non-deleted ICP for a project."""
        result = await db.execute(
            select(CustomerICP)
            .filter(CustomerICP.project_id == project_id, CustomerICP.is_deleted == False)
            .order_by(CustomerICP.version.desc())
        )
        return result.scalars().first()

    async def get_by_version(self, db: AsyncSession, project_id: UUID, version: int) -> Optional[CustomerICP]:
        """Get a specific ICP version for a project."""
        result = await db.execute(
            select(CustomerICP)
            .filter(
                CustomerICP.project_id == project_id,
                CustomerICP.version == version,
                CustomerICP.is_deleted == False
            )
        )
        return result.scalars().first()

    async def get_history(self, db: AsyncSession, project_id: UUID) -> List[CustomerICP]:
        """Get all ICP versions for a project."""
        result = await db.execute(
            select(CustomerICP)
            .filter(CustomerICP.project_id == project_id, CustomerICP.is_deleted == False)
            .order_by(CustomerICP.version.desc())
        )
        return list(result.scalars().all())

icp_repo = CRUDCustomerICP(CustomerICP)

