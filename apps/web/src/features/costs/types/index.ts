export interface CostCategoryItem {
  name: string;
  cost: number;
  percentage: number;
  description: string;
}

export interface CostCategoryGroup {
  title: string;
  total: number;
  percentage: number;
  items: CostCategoryItem[];
}

export interface CostBreakdownFlatItem {
  category: string;
  estimated_cost: number;
  description: string;
}

export interface ScenarioItem {
  id: string;
  name: string;
  budget: number;
  timeline_months: number;
  team_size: number;
  monthly_burn: number;
  confidence: number;
  description: string;
  highlights: string[];
}

export interface TeamRoleItem {
  role: string;
  count: number;
  rate_monthly: number;
  allocation: string;
  duration: string;
  cost: number;
}

export interface TimelinePhaseItem {
  phase: string;
  duration: string;
  cost: number;
  milestone: string;
  status: 'Completed' | 'In Progress' | 'Planned';
}

export interface CostDriverItem {
  name: string;
  percentage: number;
  impact: 'High' | 'Medium' | 'Low';
  description: string;
}

export interface CostRecommendationItem {
  id: string;
  title: string;
  savings: string;
  priority: 'High' | 'Medium' | 'Low';
  description: string;
}

export interface MonthlyTrendItem {
  month: string;
  infrastructure: number;
  ai_usage: number;
  operations: number;
  total: number;
}

export interface CostEstimationData {
  estimated_budget: number;
  timeline_months: number;
  team_size: number;
  cloud_cost_monthly: number;
  maintenance_cost_monthly: number;
  success_confidence: number;
  risk_buffer_percentage: number;
  reasoning: string;
  categories: {
    development: CostCategoryGroup;
    infrastructure: CostCategoryGroup;
    ai_costs: CostCategoryGroup;
    operational: CostCategoryGroup;
  };
  cost_breakdown: CostBreakdownFlatItem[];
  scenarios: ScenarioItem[];
  team_planning: {
    roles: TeamRoleItem[];
  };
  timeline_phases: TimelinePhaseItem[];
  cost_drivers: CostDriverItem[];
  ai_recommendations: CostRecommendationItem[];
  trends: MonthlyTrendItem[];
}
