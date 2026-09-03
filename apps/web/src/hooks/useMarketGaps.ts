import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export interface MarketGap {
  id: string;
  analysis_id: string;
  gap_type: string;
  title: string;
  description: string;
  opportunity_score?: number;
}

export const useMarketGaps = (projectId: string) => {
  return useQuery({
    queryKey: ['market-gaps', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/market-gaps`);
      return data as MarketGap[];
    },
    retry: false
  });
};

export const useGenerateMarketGaps = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/projects/${projectId}/market-gaps/generate`);
      return data as MarketGap[];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['market-gaps', projectId] });
      queryClient.invalidateQueries({ queryKey: ['competitor-analysis', projectId] });
    }
  });
};
