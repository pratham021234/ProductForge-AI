from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Any
import uuid

from app.api.dependencies import get_db, get_current_user
from app.models.user import User
from app.ml.services.dataset_service import DatasetService
from app.ml.schemas.dataset import (
    DatasetUploadResponse, 
    ProcessedDatasetResponse, 
    DataQualityReportResponse,
    DatasetProcessingRequest
)

router = APIRouter(prefix="/datasets", tags=["ML Datasets"])

@router.post("/upload")
async def upload_dataset(
    file: UploadFile = File(...),
    project_id: uuid.UUID = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Uploads a dataset (CSV, XLSX, JSON) for ML Engine ingestion."""
    service = DatasetService(db)
    organization_id = current_user.current_organization_id
    
    # organization_id check based on your platform's standard logic
    if not organization_id:
        # fallback for testing
        organization_id = uuid.uuid4()

    result = await service.upload_dataset(organization_id, file, project_id)
    return result

@router.post("/{upload_id}/process")
async def process_dataset(
    upload_id: uuid.UUID,
    request: DatasetProcessingRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Processes an uploaded dataset (cleaning, mapping, encoding, normalization)."""
    service = DatasetService(db)
    options = request.model_dump()
    result = await service.process_dataset(upload_id, options)
    return result

@router.get("/", response_model=List[DatasetUploadResponse])
async def list_datasets(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all uploaded datasets for the organization."""
    service = DatasetService(db)
    org_id = current_user.current_organization_id
    if not org_id:
        return []
    return await service.list_datasets(org_id, skip, limit)

@router.get("/{upload_id}", response_model=DatasetUploadResponse)
async def get_dataset(
    upload_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get dataset upload details."""
    service = DatasetService(db)
    return await service.get_dataset(upload_id)

@router.get("/{upload_id}/report", response_model=DataQualityReportResponse)
async def get_dataset_report(
    upload_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Generates and retrieves the Data Quality Report for a dataset."""
    service = DatasetService(db)
    return await service.get_dataset_report(upload_id)

@router.delete("/{upload_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_dataset(
    upload_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Deletes a dataset and all its processed variations."""
    service = DatasetService(db)
    await service.delete_dataset(upload_id)
    return None
