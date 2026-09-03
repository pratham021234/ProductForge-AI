import uuid
from typing import Dict, Any, List
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException

from app.repositories.persona_repository import PersonaRepository
from app.schemas.persona import PersonaAgentResponse, PersonaBase, ICPBase, JTBDBase, UserJourneyBase

class PersonaResearchService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repo = PersonaRepository(db)

    async def get_persona_analysis(self, project_id: uuid.UUID) -> Dict[str, Any]:
        """Fetch persona analysis from DB."""
        personas = await self.repo.get_personas_by_project(project_id)
        icp = await self.repo.get_icp_by_project(project_id)
        jtbds = await self.repo.get_jtbds_by_project(project_id)
        journeys = await self.repo.get_user_journeys_by_project(project_id)

        if not personas:
            raise HTTPException(status_code=404, detail="Persona analysis not found for this project.")

        return {
            "personas": personas,
            "icp": icp,
            "jtbd": jtbds,
            "user_journey": journeys
        }

    async def save_agent_results(self, project_id: uuid.UUID, results: Dict[str, Any]):
        """Save the agent's research results into the database."""
        personas = [PersonaBase(**p) for p in results.get("personas", [])]
        icp_data = results.get("icp")
        icp = ICPBase(**icp_data) if icp_data else None
        
        jtbds = [JTBDBase(**j) for j in results.get("jtbd", [])]
        journeys = [UserJourneyBase(**u) for u in results.get("user_journey", [])]

        if icp:
            await self.repo.save_persona_analysis(
                project_id=project_id,
                personas=personas,
                icp=icp,
                jtbds=jtbds,
                user_journeys=journeys
            )
