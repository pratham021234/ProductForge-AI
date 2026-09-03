import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Competitor } from './useCompetitors';

export interface CompetitorStrength {
  id: string;
  competitor_id: string;
  strength: string;
}

export interface CompetitorWeakness {
  id: string;
  competitor_id: string;
  weakness: string;
}

export interface CompetitorAIFeature {
  id: string;
  competitor_id: string;
  feature: string;
}

export interface CompetitorIntegration {
  id: string;
  competitor_id: string;
  integration: string;
}

export interface CompetitorResearchResponse extends Competitor {
  competitor_type?: string;
  target_market?: string;
  strengths: CompetitorStrength[];
  weaknesses: CompetitorWeakness[];
  ai_features: CompetitorAIFeature[];
  integrations: CompetitorIntegration[];
}

export const useResearchAllCompetitors = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/projects/${projectId}/competitors/research`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['competitors', projectId] });
    }
  });
};

export const useCompetitorList = (projectId: string) => {
  return useQuery({
    queryKey: ['competitors', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/competitors`);
      return data as CompetitorResearchResponse[];
    }
  });
};

export const useCompetitorProfile = (competitorId: string) => {
  return useQuery({
    queryKey: ['competitor-profile', competitorId],
    queryFn: async () => {
      const { data } = await api.get(`/competitors/${competitorId}`);
      return data as CompetitorResearchResponse;
    },
    enabled: !!competitorId,
  });
};

export const useRefreshCompetitorResearch = (competitorId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/competitors/${competitorId}/refresh`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['competitor-profile', competitorId] });
    }
  });
};
