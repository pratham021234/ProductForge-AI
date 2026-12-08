from uuid import UUID
from typing import List
from collections import Counter
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import (
    ProjectAccessContext,
    get_db,
    require_project_read,
    require_project_write,
)
from app.schemas.feature_matrix import FeatureMatrixResponse, FeatureCategoryResponse
from app.services.feature_matrix_service import feature_matrix_service

router = APIRouter(prefix="/projects/{project_id}/feature-matrix", tags=["feature-matrix"])


@router.post("/generate", response_model=FeatureMatrixResponse, status_code=status.HTTP_200_OK)
async def generate_feature_matrix(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    matrix = await feature_matrix_service.generate_feature_matrix(db, project_id=ctx.project.id)
    return feature_matrix_service.format_matrix_response(matrix)


@router.post("/regenerate", response_model=FeatureMatrixResponse, status_code=status.HTTP_200_OK)
async def regenerate_feature_matrix(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    matrix = await feature_matrix_service.regenerate_feature_matrix(db, project_id=ctx.project.id)
    return feature_matrix_service.format_matrix_response(matrix)


@router.get("", response_model=FeatureMatrixResponse)
async def get_feature_matrix(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    matrix = await feature_matrix_service.get_feature_matrix(db, project_id=ctx.project.id)
    if not matrix:
        raise HTTPException(status_code=404, detail="Feature matrix not found")
    return feature_matrix_service.format_matrix_response(matrix)


@router.get("/categories", response_model=List[FeatureCategoryResponse])
async def get_feature_matrix_categories(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    matrix = await feature_matrix_service.get_feature_matrix(db, project_id=ctx.project.id)
    if not matrix:
        return []

    formatted = feature_matrix_service.format_matrix_response(matrix)
    counter = Counter(f["category"] for f in formatted["features"])
    categories = [{"name": name, "count": count} for name, count in counter.items()]
    categories.sort(key=lambda x: x["count"], reverse=True)
    return categories
