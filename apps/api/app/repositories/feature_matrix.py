from typing import Optional, List
from uuid import UUID
from sqlalchemy import select, delete
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.base import CRUDBase
from app.models.feature_matrix import FeatureMatrix, Feature, CompetitorFeatureMapping, ProductFeatureMapping

class CRUDFeatureMatrix(CRUDBase[FeatureMatrix]):
    async def get_by_project(self, db: AsyncSession, project_id: UUID) -> Optional[FeatureMatrix]:
        result = await db.execute(
            select(FeatureMatrix)
            .options(
                selectinload(FeatureMatrix.features).selectinload(Feature.competitor_mappings),
                selectinload(FeatureMatrix.features).selectinload(Feature.product_mapping)
            )
            .filter(FeatureMatrix.project_id == project_id)
        )
        return result.scalars().first()

    async def delete_by_project(self, db: AsyncSession, project_id: UUID) -> None:
        await db.execute(
            delete(FeatureMatrix)
            .filter(FeatureMatrix.project_id == project_id)
        )
        await db.commit()

feature_matrix_repo = CRUDFeatureMatrix(FeatureMatrix)
