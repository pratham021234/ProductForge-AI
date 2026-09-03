export interface VisFeature {
  id: string;
  name: string;
  description?: string;
  priority_score: number;
  rice_score: number;
  rice_impact: number;
  rice_effort: number;
  rice_confidence: number;
  rice_reach: number;
  ice_impact?: number;
  ice_confidence?: number;
  ice_ease?: number;
  ice_score: number;
  moscow_category: string;
  ai_reasoning?: string;
  scope_category?: string;
  sprint_assignment?: string;
  
  // Dependency and Engineering attributes
  dependencies?: string[];
  blocks?: string[];
  status?: string; // Ready | In Progress | Blocked | Completed
  complexity?: string; // Low | Medium | High
  estimated_days?: number;
  estimated_cost?: number;
}

export interface VisMetrics {
  total_features: number;
  must_have_count: number;
  should_have_count?: number;
  could_have_count?: number;
  wont_have_count?: number;
  average_priority_score?: number;
  estimated_timeline: string;
  estimated_cost?: string;
  mvp_readiness_score: number;
  dependency_risk_score?: string;
}

export interface Module5VisualizationResponse {
  project_id: string;
  metrics: VisMetrics;
  features: VisFeature[];
}
