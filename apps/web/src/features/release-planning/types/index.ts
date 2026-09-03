export interface ReleaseFeature {
  id: string;
  release_id: string;
  feature_id: string;
  feature_name?: string;
  priority_score: number;
  estimated_effort?: string;
  sequence: number;
}

export interface Milestone {
  id: string;
  release_id: string;
  title: string;
  description?: string;
  target_date?: string;
  status: string;
}

export interface Sprint {
  id: string;
  release_id: string;
  sprint_number: number;
  title: string;
  duration_weeks: number;
  objective?: string;
}

export interface Release {
  id: string;
  release_plan_id: string;
  version: string;
  name: string;
  goal?: string;
  start_date?: string;
  target_date?: string;
  status: string;
  
  features: ReleaseFeature[];
  milestones: Milestone[];
  sprints: Sprint[];
}

export interface ReleasePlan {
  id: string;
  project_id: string;
  title: string;
  description?: string;
  planning_method: string;
  created_at: string;
  updated_at: string;
  
  releases: Release[];
}
