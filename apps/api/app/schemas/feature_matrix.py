from typing import List, Optional, Dict
from uuid import UUID
from pydantic import BaseModel, ConfigDict
from datetime import datetime

class CompetitorFeatureMappingBase(BaseModel):
    competitor_id: UUID
    is_supported: bool
    status_text: Optional[str] = None

class ProductFeatureMappingBase(BaseModel):
    is_supported: bool
    status_text: Optional[str] = None

class FeatureRowResponse(BaseModel):
    id: UUID
    name: str
    category: str
    product: Optional[ProductFeatureMappingBase] = None
    competitors: Dict[str, CompetitorFeatureMappingBase] = {} # Keyed by competitor_id

    model_config = ConfigDict(from_attributes=True)

class FeatureMatrixResponse(BaseModel):
    id: UUID
    project_id: UUID
    status: str
    created_at: datetime
    features: List[FeatureRowResponse]

    model_config = ConfigDict(from_attributes=True)

class GenerateFeatureMatrixRequest(BaseModel):
    pass # Currently no body needed since we derive context from project

class FeatureCategoryResponse(BaseModel):
    name: str
    count: int
