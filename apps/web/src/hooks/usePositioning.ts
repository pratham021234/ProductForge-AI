import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export interface CompetitiveAdvantage {
  id: string;
  title: string;
  description: string;
  score: number;
}

export interface Differentiator {
  id: string;
  title: string;
  description: string;
  importance_score: number;
}

export interface MarketPosition {
  id: string;
  position_category: string;
  description: string;
  confidence_score: number;
}

export interface CompetitiveMoat {
  id: string;
  moat_type: string;
  description: string;
  strength_score: number;
}

export interface PositioningReport {
  id: string;
  project_id: string;
  generated_by?: string;
  positioning_statement?: string;
  unique_value_proposition?: string;
  executive_summary?: string;
  strategic_recommendations?: string;
  advantages: CompetitiveAdvantage[];
  differentiators: Differentiator[];
  market_positions: MarketPosition[];
  moats: CompetitiveMoat[];
  created_at: string;
  updated_at: string;
}

export const usePositioning = (projectId: string) => {
  return useQuery({
    queryKey: ['positioning', projectId],
    queryFn: async () => {
      try {
        const { data } = await api.get(`/projects/${projectId}/positioning`);
        return data as PositioningReport;
      } catch (err: any) {
        if (err.response?.status === 404) {
          return null;
        }
        throw err;
      }
    },
    retry: false
  });
};

export const useGeneratePositioning = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/projects/${projectId}/positioning/generate`);
      return data as PositioningReport;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['positioning', projectId] });
    }
  });
};
