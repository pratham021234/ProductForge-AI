export interface JTBDJob {
  job: string;
  importance_score?: number;
  impact_score?: number;
  relevance_score?: number;
}

export interface JTBDPainPoint {
  point: string;
  severity?: number;
}

export interface JTBDOutcome {
  outcome: string;
  priority?: number;
}

export interface JTBDOpportunity {
  insight: string;
  potential?: string;
}

export interface JTBDRecommendation {
  action: string;
  impact?: string;
}

export interface JTBDAlternative {
  name: string;
  shortcoming?: string;
}

export interface JTBDReport {
  id: string;
  project_id: string;
  created_by?: string;
  functional_jobs: JTBDJob[];
  emotional_jobs: JTBDJob[];
  social_jobs: JTBDJob[];
  pain_points: JTBDPainPoint[];
  desired_outcomes: JTBDOutcome[];
  alternatives: JTBDAlternative[];
  opportunities: JTBDOpportunity[];
  recommendations: JTBDRecommendation[];
  summary?: string;
  generated_at?: string;
  created_at: string;
  updated_at: string;
}

export interface JTBDGenerationResponse {
  status: string;
  message: string;
  report: JTBDReport;
}
