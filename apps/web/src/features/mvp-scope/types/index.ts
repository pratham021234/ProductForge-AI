export interface ScopeFeatureDecision {
  id: string;
  scope_id: string;
  feature_id: string;
  feature_name?: string;
  decision: 'Build Now' | 'Build Later' | "Don't Build";
  reason: string;
  priority_score: number;
  rice_score?: number;
  ice_score?: number;
  moscow_category?: string;
  complexity?: string;
  created_at: string;
  updated_at: string;
}

export interface MVPScopeInsights {
  estimated_duration_weeks?: number;
  recommended_team_size?: number;
  complexity_warning?: string;
}

export interface MVPScope {
  id: string;
  project_id: string;
  generated_at?: string;
  insights?: MVPScopeInsights;
  
  decisions: ScopeFeatureDecision[];
  
  build_now: ScopeFeatureDecision[];
  build_later: ScopeFeatureDecision[];
  dont_build: ScopeFeatureDecision[];
  
  created_at: string;
  updated_at: string;
}

export type UpdateScopeDecisionPayload = {
  decision: 'Build Now' | 'Build Later' | "Don't Build";
};
