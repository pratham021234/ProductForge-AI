import { Module5ExtractedFeature } from '@/features/module5-features/types';

export interface Module5FeaturePriority {
  id: string;
  project_id: string;
  feature_id: string;
  
  rice_reach: number;
  rice_impact: number;
  rice_confidence: number;
  rice_effort: number;
  rice_score: number;
  
  ice_impact: number;
  ice_confidence: number;
  ice_ease: number;
  ice_score: number;
  
  moscow_category: string;
  priority_rank: number;
  ai_reasoning?: string;
  
  created_at: string;
  updated_at: string;

  // Populated in frontend logic by joining data
  feature?: Module5ExtractedFeature;
}

export interface Module5PriorityUpdatePayload {
  rice_reach?: number;
  rice_impact?: number;
  rice_confidence?: number;
  rice_effort?: number;
  ice_impact?: number;
  ice_confidence?: number;
  ice_ease?: number;
  moscow_category?: string;
}
