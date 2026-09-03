export type AgentExecutionStatus =
  | 'pending'
  | 'queued'
  | 'running'
  | 'completed'
  | 'failed'
  | 'cancelled';

export interface AgentNodeData {
  id: string;
  name: string;
  role: string;
  status: AgentExecutionStatus;
  step_order: number;
  duration_seconds: number;
  started_at?: string;
  completed_at?: string;
  summary?: string;
  output?: Record<string, any>;
  input?: Record<string, any>;
  errors?: string[];
}

export interface WorkflowEdgeData {
  source: string;
  target: string;
}

export interface TimelineEvent {
  id: string;
  agent_id: string;
  agent_name: string;
  event: string;
  timestamp: string;
  duration: string;
  status: AgentExecutionStatus;
}

export interface AgentLogEntry {
  id: string;
  timestamp: string;
  agent_id: string;
  level: 'INFO' | 'WARNING' | 'ERROR';
  message: string;
}

export interface ExecutionMetrics {
  total_duration_seconds: number;
  average_agent_duration_seconds: number;
  completed_agents: number;
  total_agents: number;
  failed_agents: number;
  success_rate_percentage: number;
  total_workflow_runs: number;
  last_run_timestamp?: string;
}

export interface WorkflowRunHistoryItem {
  run_id: string;
  started_at: string;
  duration: string;
  status: AgentExecutionStatus;
  completed_agents: string;
  trigger: string;
}

export interface WorkflowTelemetryResponse {
  project_id: string;
  project_name: string;
  workflow_status: string;
  workflow_progress: number;
  current_step: string;
  nodes: AgentNodeData[];
  edges: WorkflowEdgeData[];
  timeline: TimelineEvent[];
  logs: AgentLogEntry[];
  metrics: ExecutionMetrics;
  history: WorkflowRunHistoryItem[];
}
