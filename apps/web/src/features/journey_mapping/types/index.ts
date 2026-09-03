export interface EmotionalState {
  state: string;
  score?: number;
}

export interface UserJourneyStage {
  id: string;
  stage_name: string;
  position: number;
  goals: string[];
  actions: string[];
  pain_points: string[];
  opportunities: string[];
  emotional_state?: EmotionalState;
  friction_score?: number;
}

export interface JourneyRecommendation {
  id: string;
  category: string;
  recommendation: string;
  priority: number;
}

export interface JourneyMapSummary {
  top_friction_points: string[];
  biggest_opportunities: string[];
  highest_drop_off_risk_stage?: string;
  strongest_retention_opportunity?: string;
}

export interface UserJourneyMap {
  id: string;
  project_id: string;
  title: string;
  summary?: JourneyMapSummary;
  stages: UserJourneyStage[];
  recommendations: JourneyRecommendation[];
  created_at: string;
  updated_at: string;
}

export interface JourneyGenerationResponse {
  status: string;
  message: string;
  journey: UserJourneyMap;
}
