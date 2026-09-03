import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export interface Competitor {
  id: string;
  project_id?: string;
  name: string;
  website?: string;
  category?: string;
  description?: string;
  tagline?: string;
  market_position?: 'Leader' | 'Challenger' | 'Niche' | 'Incumbent' | string;
  threat_level?: 'Critical' | 'High' | 'Medium' | 'Low' | string;
  strength_score?: number;
  pricing_tier?: string;
  pricing_details?: Record<string, any>;
  swot_analysis?: {
    strengths?: string[];
    weaknesses?: string[];
    opportunities?: string[];
    threats?: string[];
  };
}

export interface PricingAnalysis {
  id: string;
  project_id?: string;
  average_price?: string;
  lowest_price?: string;
  highest_price?: string;
  median_price?: string;
  pricing_model?: string;
  pricing_summary?: string;
  distribution?: Array<{ name: string; count: number; color: string }>;
  ai_pricing_insights?: string;
}

export interface FeatureMatrixItem {
  id: string;
  feature: string;
  category?: string;
  competitor_support: Record<string, boolean | string>;
}

export interface MarketGapItem {
  id: string;
  gap: string;
  impact: string;
  opportunity_score: number;
  category?: string;
  market_demand?: number;
  competition_level?: number;
  quadrant?: string;
  recommendation?: 'Build Now' | 'Build Later' | 'Avoid' | string;
}

export interface CompetitorAnalysisPayload {
  competitors: Competitor[];
  pricing_analysis?: PricingAnalysis;
  feature_matrix?: FeatureMatrixItem[];
  market_gaps?: MarketGapItem[];
  industry?: string;
  updated_at?: string;
}

export interface ComparisonOverviewItem {
  competitor_id: string;
  name: string;
  website?: string;
  category?: string;
  market_position: string;
  threat_level: string;
  strength_score: number;
  pricing_tier: string;
  company_size: string;
  target_market: string;
  ai_summary: string;
}

export interface ComparisonFeatureItem {
  feature_name: string;
  category: string;
  support_by_competitor: Record<string, 'supported' | 'partial' | 'missing'>;
}

export interface ComparisonPricingItem {
  competitor_id: string;
  name: string;
  monthly_price: string;
  annual_price: string;
  enterprise_price: string;
  free_trial: boolean;
  freemium: boolean;
}

export interface ComparisonSWOTItem {
  competitor_id: string;
  name: string;
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface ComparisonAIRecommendation {
  best_overall: string;
  best_value: string;
  best_enterprise: string;
  biggest_competitor: string;
  market_opportunity: string;
  strategic_takeaway: string;
}

export interface CompetitorComparisonResponse {
  project_id: string;
  competitors: ComparisonOverviewItem[];
  features: ComparisonFeatureItem[];
  pricing: ComparisonPricingItem[];
  swot: ComparisonSWOTItem[];
  ai_recommendation: ComparisonAIRecommendation;
}

export const useCompetitorAnalysis = (projectId: string) => {
  return useQuery<CompetitorAnalysisPayload>({
    queryKey: ['competitor-analysis', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/competitor-analysis`);
      return data;
    },
    enabled: Boolean(projectId),
    staleTime: 1000 * 60 * 3,
  });
};

export const useCompetitors = (projectId: string) => {
  return useQuery<Competitor[]>({
    queryKey: ['competitors', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/competitor-analysis/competitors`);
      return data;
    },
    enabled: Boolean(projectId),
  });
};

export const useCompetitorComparison = (projectId: string, competitorIds?: string[]) => {
  return useQuery<CompetitorComparisonResponse>({
    queryKey: ['competitor-comparison', projectId, competitorIds],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/competitor-analysis/compare`, {
        params: competitorIds && competitorIds.length > 0 ? { competitor_ids: competitorIds } : {},
      });
      return data;
    },
    enabled: Boolean(projectId),
  });
};

export const useGenerateCompetitorAnalysis = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/projects/${projectId}/competitor-analysis/generate`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['competitor-analysis', projectId] });
      queryClient.invalidateQueries({ queryKey: ['competitors', projectId] });
      queryClient.invalidateQueries({ queryKey: ['competitor-comparison', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
};

export const useRegenerateCompetitorAnalysis = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/projects/${projectId}/competitor-analysis/regenerate`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['competitor-analysis', projectId] });
      queryClient.invalidateQueries({ queryKey: ['competitors', projectId] });
      queryClient.invalidateQueries({ queryKey: ['competitor-comparison', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
};
