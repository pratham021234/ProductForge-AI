export interface StrategicRecommendations {
  Product?: string[];
  Marketing?: string[];
  MVP?: string[];
  Risk?: string[];
  [key: string]: string[] | undefined;
}

export interface ResearchInsight {
  id: string;
  project_id: string;
  top_pain_point?: string;
  biggest_opportunity?: string;
  primary_buyer?: string;
  primary_goal?: string;
  positioning?: string;
  customer_maturity?: string;
  recommendations_json?: StrategicRecommendations;
  created_at: string;
  updated_at: string;
}

export interface UnifiedDashboardResponse {
  insights?: ResearchInsight;
  icp?: Record<string, any>;
  personas: Array<Record<string, any>>;
  jtbd: Array<Record<string, any>>;
  journey?: {
    title: string;
    summary?: any;
    stages: Array<Record<string, any>>;
  };
}

export interface DashboardGenerationResponse {
  status: string;
  message: string;
  insights?: ResearchInsight;
}
