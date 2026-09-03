from enum import Enum

class WorkflowStatus(str, Enum):
    DRAFT = "draft"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"

class AgentStatus(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"

class AgentName(str, Enum):
    START = "start_node"
    VALIDATION = "validation_agent"
    COMPETITOR = "competitor_agent"
    PERSONA = "persona_agent"
    PM = "pm_agent"
    ROADMAP = "roadmap_agent"
    ARCHITECT = "architect_agent"
    COST = "cost_agent"
    ML = "ml_node"
    REPORT = "report_node"
    END = "end_node"
