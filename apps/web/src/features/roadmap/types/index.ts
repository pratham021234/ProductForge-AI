export interface RoadmapFeature {
  id: string;
  name: string;
  effort: number; // 1-10 points
  impact: number; // 1-10
  status: 'Planned' | 'Active' | 'In Progress' | 'Completed' | 'Delayed' | 'Blocked';
  sprint?: string;
  progress?: number; // 0 - 100
  start_date?: string;
  end_date?: string;
  dependencies?: string[];
  description?: string;
  epic?: string;
  owner?: string;
}

export interface RoadmapQuarter {
  quarter_name: string; // Q1 2026, Q2 2026, etc.
  theme: string;
  capacity: number; // e.g. 85%
  status: 'Completed' | 'Active' | 'Planned';
  objectives: string[];
  features: RoadmapFeature[];
}

export interface RoadmapSprint {
  id: string;
  name: string;
  status: 'Completed' | 'Active' | 'Planned';
  focus: string;
  velocity: number;
  completion_rate: number;
  burn_rate: 'Optimal' | 'Healthy' | 'At Risk' | 'Planned';
  features: string[]; // Feature names or IDs
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  due_date: string;
  status: 'Completed' | 'In Progress' | 'Planned' | 'Delayed';
  progress: number;
  dependencies: string[];
  description?: string;
}

export interface RoadmapRelease {
  id: string;
  version: string;
  name: string;
  goal: string;
  status: 'Active' | 'Planned' | 'Completed';
  readiness_score: number; // 0 - 100
  target_date: string;
  features: string[];
}

export interface RoadmapMetrics {
  roadmap_health_score: number;
  completed_features: number;
  in_progress_features: number;
  planned_features: number;
  blocked_features: number;
  total_features: number;
  sprint_velocity: number;
  sprint_completion_rate: number;
  upcoming_milestones: number;
  completed_milestones: number;
  delayed_milestones: number;
  release_readiness: number;
}

export interface RoadmapData {
  roadmap_health_score: number;
  active_phase: string;
  quarters: RoadmapQuarter[];
  sprints: RoadmapSprint[];
  milestones: RoadmapMilestone[];
  releases: RoadmapRelease[];
  metrics: RoadmapMetrics;
}
