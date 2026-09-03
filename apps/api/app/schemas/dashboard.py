from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from uuid import UUID

# Executive Summary Metrics
class ExecutiveMetric(BaseModel):
    key: str
    title: str
    value: int
    delta: str
    trend: str = "up"  # "up", "down", "neutral"
    description: Optional[str] = None
    icon: Optional[str] = None

class MetricCards(BaseModel):
    total_projects: int
    total_reports: int
    total_analyses: int
    organization_members: int
    total_personas: int = 0
    total_competitors: int = 0
    total_roadmaps: int = 0
    total_architectures: int = 0
    total_predictions: int = 0
    executive_metrics: List[ExecutiveMetric] = []

# Project Health Score
class HealthScoreComponent(BaseModel):
    id: str
    name: str
    score: int = Field(ge=0, le=100)
    weight: float = Field(ge=0, le=1.0)
    status: str  # "Completed", "In Progress", "Not Started", "Needs Attention"
    findings: Optional[str] = None

class ProjectHealthScore(BaseModel):
    overall_score: int = Field(ge=0, le=100)
    status: str  # "Excellent" (90-100), "Healthy" (75-89), "At Risk" (50-74), "Incomplete" (0-49)
    status_color: str  # "emerald", "indigo", "amber", "rose"
    completion_percentage: int = Field(ge=0, le=100)
    components: List[HealthScoreComponent] = []
    last_updated: Optional[datetime] = None
    summary: Optional[str] = None

# Module Progress Visualization (9 Modules)
class ModuleProgressItem(BaseModel):
    id: str
    name: str
    status: str  # "Not Started", "In Progress", "Completed", "Blocked"
    completion_percentage: int = Field(ge=0, le=100)
    last_updated: Optional[datetime] = None
    route_path: str
    summary_text: Optional[str] = None
    icon: str
    action_label: str = "Open Module"

class ModulesProgressSummary(BaseModel):
    completed_modules: int
    total_modules: int = 9
    overall_percentage: int = Field(ge=0, le=100)
    modules: List[ModuleProgressItem] = []

# Cross-Module Workflow Tracking & Pipeline (10 Stages)
class WorkflowStageItem(BaseModel):
    id: str
    name: str
    stage_number: int
    status: str  # "Completed", "In Progress", "Waiting", "Blocked"
    completion_percentage: int = Field(ge=0, le=100)
    dependency_status: str
    is_blocked: bool = False
    dependencies_met: bool = True
    prerequisites: List[str] = []
    route_path: str

class WorkflowTrackingResponse(BaseModel):
    current_stage_index: int
    stages: List[WorkflowStageItem] = []
    overall_status: str = "In Progress"

# AI Insights Widget
class AIInsightItem(BaseModel):
    id: str
    type: str  # "Opportunity", "Risk", "Recommendation", "Strategy", "Benchmark"
    priority: str  # "Low", "Medium", "High", "Critical"
    title: str
    description: str
    recommendation: str
    confidence_score: float = Field(ge=0.0, le=1.0)  # e.g. 0.92 -> 92%
    module: str
    action_label: Optional[str] = None
    action_url: Optional[str] = None
    created_at: datetime
    is_dismissed: bool = False
    is_saved: bool = False

# Activity Feed
class ActivityItem(BaseModel):
    id: UUID
    action: str
    category: str = "general"  # "research", "roadmaps", "architecture", "costs", "reports", "predictions", "projects"
    description: Optional[str] = None
    metadata_: Optional[Dict[str, Any]] = None
    created_at: datetime
    user_name: Optional[str] = None
    user_avatar: Optional[str] = None
    project_id: Optional[UUID] = None
    project_name: Optional[str] = None

class PaginatedActivityResponse(BaseModel):
    items: List[ActivityItem]
    total: int
    page: int
    size: int
    pages: int

# 30-Day Usage Analytics
class UsageStat(BaseModel):
    date: str
    projects: int
    reports: int
    analyses: int
    ai_runs: int = 0

# Quick Action
class QuickActionRequest(BaseModel):
    action_type: str
    project_id: Optional[UUID] = None
    payload: Optional[Dict[str, Any]] = None

class QuickActionResponse(BaseModel):
    success: bool
    message: str
    redirect_url: Optional[str] = None
    job_id: Optional[str] = None

# Insight Dismiss
class InsightDismissRequest(BaseModel):
    insight_id: str
    project_id: Optional[UUID] = None

# Master Dashboard Response
class DashboardResponse(BaseModel):
    metrics: MetricCards
    health_score: ProjectHealthScore
    modules_progress: ModulesProgressSummary
    workflow_tracking: WorkflowTrackingResponse
    ai_insights: List[AIInsightItem]
    recent_activity: List[ActivityItem]
    usage_analytics: List[UsageStat]
    active_project_id: Optional[UUID] = None
    active_project_name: Optional[str] = None
