from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from uuid import UUID
from datetime import datetime

class MLModelBase(BaseModel):
    name: str = Field(..., description="Name of the ML model")
    version: str = Field(..., description="Version of the model")
    model_type: str = Field(..., description="Type of the model (e.g., classification, regression)")
    framework: str = Field(..., description="Framework used (e.g., sklearn, pytorch)")
    status: str = Field("draft", description="Model status")
    training_dataset: Optional[str] = Field(None, description="Dataset used for training")
    metrics_json: Optional[Dict[str, Any]] = Field(None, description="Performance metrics")
    artifact_path: Optional[str] = Field(None, description="Path to model artifact")

class MLModelCreate(MLModelBase):
    pass

class MLModelUpdate(BaseModel):
    name: Optional[str] = None
    version: Optional[str] = None
    model_type: Optional[str] = None
    framework: Optional[str] = None
    status: Optional[str] = None
    training_dataset: Optional[str] = None
    metrics_json: Optional[Dict[str, Any]] = None
    artifact_path: Optional[str] = None

class MLModelResponse(MLModelBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
