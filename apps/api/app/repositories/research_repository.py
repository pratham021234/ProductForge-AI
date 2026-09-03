from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.competitor_repository import CompetitorRepository
from app.repositories.persona_repository import PersonaRepository

class ResearchRepository:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.competitors = CompetitorRepository(db)
        self.personas = PersonaRepository(db)
