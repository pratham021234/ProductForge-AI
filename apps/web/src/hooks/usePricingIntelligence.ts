import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export interface CompetitorPricing {
  id: string;
  project_id: string;
  competitor_id: string;
  plan_name: string;
  pricing_model?: string;
  monthly_price?: number;
  annual_price?: number;
  currency: string;
  free_trial: boolean;
  freemium: boolean;
  target_segment?: string;
  created_at: string;
  updated_at: string;
}

export interface PricingAnalysis {
  id: string;
  project_id: string;
  lowest_price?: number;
  highest_price?: number;
  average_price?: number;
  median_price?: number;
  pricing_summary?: string;
  market_position?: string;
  generated_at?: string;
}

export interface PricingReport {
  analysis: PricingAnalysis;
  competitor_pricing: CompetitorPricing[];
}

export interface PricingSnapshot {
  id: string;
  competitor_id: string;
  snapshot_date: string;
  monthly_price?: number;
  annual_price?: number;
  notes?: string;
}

export const usePricingIntelligence = (projectId: string) => {
  return useQuery({
    queryKey: ['pricing-intelligence', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/pricing`);
      return data as PricingReport;
    },
    retry: false
  });
};

export const usePricingHistory = (projectId: string) => {
  return useQuery({
    queryKey: ['pricing-history', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/pricing/history`);
      return data as PricingSnapshot[];
    },
    retry: false
  });
};

export const useGeneratePricingIntelligence = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/projects/${projectId}/pricing/analyze`);
      return data as PricingReport;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pricing-intelligence', projectId] });
      queryClient.invalidateQueries({ queryKey: ['pricing-history', projectId] });
    }
  });
};
