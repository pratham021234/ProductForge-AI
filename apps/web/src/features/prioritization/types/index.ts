export interface FeaturePrioritization {
  id: string;
  project_id: string;
  feature_id: string;
  feature_name?: string;
  reach_score: number;
  impact_score: number;
  confidence_score: number;
  effort_score: number;
  ease_score: number;
  rice_score: number;
  ice_score: number;
  moscow_category: 'Must Have' | 'Should Have' | 'Could Have' | "Won't Have";
  priority_rank: number;
  created_at: string;
  updated_at: string;
}

export type UpdatePrioritizationPayload = Partial<Omit<FeaturePrioritization, 'id' | 'project_id' | 'feature_id' | 'created_at' | 'updated_at' | 'feature_name'>>;
