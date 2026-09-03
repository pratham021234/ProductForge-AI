from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class QuarterItem(BaseModel):
    quarter_name: str = Field(..., description="E.g., Q1, Q2, Q3, Q4")
    themes: List[str] = Field(..., description="List of high-level themes or feature areas")

class SprintItem(BaseModel):
    sprint_name: str = Field(..., description="E.g., Sprint 1")
    focus: str = Field(..., description="Primary focus of the sprint")
    features: List[str] = Field(..., description="Features to be delivered")

class MilestoneItem(BaseModel):
    name: str = Field(..., description="Milestone name, e.g., MVP Complete")
    description: str = Field(..., description="What defines this milestone")

class ReleasePlan(BaseModel):
    goals: List[str] = Field(..., description="Release goals")
    dependencies: List[str] = Field(..., description="Key dependencies")
    risks: List[str] = Field(..., description="Potential risks")
    success_metrics: List[str] = Field(..., description="How to measure success")

class RoadmapResultSchema(BaseModel):
    quarters: List[QuarterItem]
    sprints: List[SprintItem]
    milestones: List[MilestoneItem]
    release_plan: ReleasePlan
    recommendations: List[str]
