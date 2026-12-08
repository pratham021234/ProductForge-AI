from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
import uuid

from app.api.dependencies import get_db, get_current_active_user
from app.dependencies.rbac import get_membership
from app.models.user import User
from app.repositories.membership import membership_repo
from app.repositories.project import project_repo
from app.ml.services.dataset_service import DatasetService
from app.ml.schemas.dataset import (
    DatasetUploadResponse,
    DataQualityReportResponse,
    DatasetProcessingRequest,
)

router = APIRouter(prefix="/datasets", tags=["ML Datasets"])


async def _resolve_org_for_upload(
    db: AsyncSession,
    current_user: User,
    organization_id: Optional[uuid.UUID],
    project_id: Optional[uuid.UUID],
) -> uuid.UUID:
    if project_id is not None:
        project = await project_repo.get(db, id=project_id)
        if not project or project.deleted_at is not None:
            raise HTTPException(status_code=404, detail="Project not found")
        membership = await membership_repo.get_by_user_and_org(
            db, user_id=current_user.id, organization_id=project.organization_id
        )
        if not membership:
            raise HTTPException(status_code=404, detail="Project not found")
        if organization_id and organization_id != project.organization_id:
            raise HTTPException(status_code=403, detail="Organization mismatch")
        return project.organization_id

    if organization_id is not None:
        await get_membership(organization_id=organization_id, current_user=current_user, db=db)
        return organization_id

    memberships = await membership_repo.get_user_organizations(db, user_id=current_user.id)
    if not memberships:
        raise HTTPException(status_code=403, detail="No active organization membership")
    return memberships[0].organization_id


async def _authorize_dataset(db: AsyncSession, upload_id: uuid.UUID, user_id: uuid.UUID):
    service = DatasetService(db)
    upload = await service.get_dataset(upload_id)
    membership = await membership_repo.get_by_user_and_org(
        db, user_id=user_id, organization_id=upload.organization_id
    )
    if not membership:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return upload


@router.post("/upload")
async def upload_dataset(
    file: UploadFile = File(...),
    project_id: Optional[uuid.UUID] = Form(default=None),
    organization_id: Optional[uuid.UUID] = Form(default=None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Uploads a dataset (CSV, XLSX, JSON) for ML Engine ingestion."""
    resolved_org_id = await _resolve_org_for_upload(db, current_user, organization_id, project_id)
    service = DatasetService(db)
    return await service.upload_dataset(resolved_org_id, file, project_id)


@router.post("/{upload_id}/process")
async def process_dataset(
    upload_id: uuid.UUID,
    request: DatasetProcessingRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    await _authorize_dataset(db, upload_id, current_user.id)
    service = DatasetService(db)
    return await service.process_dataset(upload_id, request.model_dump())


@router.get("/", response_model=List[DatasetUploadResponse])
async def list_datasets(
    organization_id: Optional[uuid.UUID] = Query(default=None),
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    resolved_org_id = await _resolve_org_for_upload(db, current_user, organization_id, None)
    service = DatasetService(db)
    return await service.list_datasets(resolved_org_id, skip, limit)


@router.get("/{upload_id}", response_model=DatasetUploadResponse)
async def get_dataset(
    upload_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    return await _authorize_dataset(db, upload_id, current_user.id)


@router.get("/{upload_id}/report", response_model=DataQualityReportResponse)
async def get_dataset_report(
    upload_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    await _authorize_dataset(db, upload_id, current_user.id)
    service = DatasetService(db)
    return await service.get_dataset_report(upload_id)


@router.delete("/{upload_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_dataset(
    upload_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    await _authorize_dataset(db, upload_id, current_user.id)
    service = DatasetService(db)
    await service.delete_dataset(upload_id)
    return None
