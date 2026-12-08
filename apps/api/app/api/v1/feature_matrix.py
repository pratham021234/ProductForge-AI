from uuid import UUID
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from collections import Counter

from app.db.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.feature_matrix import FeatureMatrixResponse, FeatureCategoryResponse
from app.services.feature_matrix_service import feature_matrix_service

router = APIRouter(prefix="/projects/{project_id}/feature-matrix", tags=["feature-matrix"])

@router.post("/generate", response_model=FeatureMatrixResponse, status_code=status.HTTP_200_OK)
async def generate_feature_matrix(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    matrix = await feature_matrix_service.generate_feature_matrix(db, project_id=project_id)
    return feature_matrix_service.format_matrix_response(matrix)

@router.post("/regenerate", response_model=FeatureMatrixResponse, status_code=status.HTTP_200_OK)
async def regenerate_feature_matrix(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    matrix = await feature_matrix_service.regenerate_feature_matrix(db, project_id=project_id)
    return feature_matrix_service.format_matrix_response(matrix)

@router.get("", response_model=FeatureMatrixResponse)
async def get_feature_matrix(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    matrix = await feature_matrix_service.get_feature_matrix(db, project_id=project_id)
    if not matrix:
        raise HTTPException(status_code=404, detail="Feature matrix not found")
    return feature_matrix_service.format_matrix_response(matrix)

@router.get("/categories", response_model=List[FeatureCategoryResponse])
async def get_feature_matrix_categories(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    matrix = await feature_matrix_service.get_feature_matrix(db, project_id=project_id)
    if not matrix:
        return []
    
    formatted = feature_matrix_service.format_matrix_response(matrix)
    counter = Counter(f["category"] for f in formatted["features"])
    categories = [{"name": name, "count": count} for name, count in counter.items()]
    categories.sort(key=lambda x: x["count"], reverse=True)
    return categories
