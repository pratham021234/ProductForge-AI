from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from uuid import UUID
from datetime import datetime

class DatasetUploadResponse(BaseModel):
    id: UUID
    organization_id: UUID
    project_id: Optional[UUID]
    filename: str
    original_format: str
    total_rows: int
    valid_rows: int
    invalid_rows: int
    upload_status: str
    created_at: datetime

    class Config:
        from_attributes = True

class ProcessedDatasetResponse(BaseModel):
    id: UUID
    dataset_upload_id: UUID
    processed_file_path: str
    preprocessing_steps: Optional[Dict[str, Any]]
    feature_count: int
    row_count: int
    created_at: datetime

    class Config:
        from_attributes = True

class DatasetValidationLogResponse(BaseModel):
    id: UUID
    row_number: int
    field_name: str
    validation_error: str
    created_at: datetime

    class Config:
        from_attributes = True

class DataQualityReportResponse(BaseModel):
    total_rows: int
    valid_rows: int
    invalid_rows: int
    missing_values: Dict[str, int]
    duplicate_rows: int
    feature_distribution: Dict[str, Any]
    class_distribution: Dict[str, Any]
    data_quality_score: float

class DatasetProcessingRequest(BaseModel):
    fill_missing_numeric: str = Field(default="mean", description="Strategy: mean, median")
    fill_missing_categorical: str = Field(default="mode", description="Strategy: mode, unknown")
    normalization_strategy: str = Field(default="standard", description="Strategy: standard, minmax")
