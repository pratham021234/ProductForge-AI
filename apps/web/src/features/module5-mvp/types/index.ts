export interface Module5FeaturePriority {
  id: string;
  feature_candidate_id: string;
  rice_score?: number;
  ice_score?: number;
  moscow_category?: 'Must Have' | 'Should Have' | 'Could Have' | "Won't Have";
  priority_rank?: number;
  notes?: string;
}

export interface Module5FeatureCandidate {
  id: string;
  mvp_plan_id: string;
  name: string;
  description?: string;
  category?: string;
  source?: string;
  priority?: Module5FeaturePriority;
}

export interface Module5MVPPlan {
  id: string;
  project_id: string;
  title: string;
  description?: string;
  status: string;
  created_at: string;
  updated_at: string;
  
  feature_candidates: Module5FeatureCandidate[];
}
