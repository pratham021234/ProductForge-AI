import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export type SWOTCategory = 'STRENGTH' | 'WEAKNESS' | 'OPPORTUNITY' | 'THREAT';

export interface SWOTItem {
  id: string;
  category: SWOTCategory;
  title: string;
  description: string;
  confidence_score?: number;
  reasoning?: string;
}

export interface SWOTAnalysis {
  id: string;
  project_id: string;
  competitor_id: string;
  generated_at: string;
  items: SWOTItem[];
}

export const useCompetitorSWOT = (projectId: string, competitorId: string) => {
  return useQuery({
    queryKey: ['swot', projectId, competitorId],
    queryFn: async () => {
      try {
        const { data } = await api.get(`/projects/${projectId}/competitors/${competitorId}/swot`);
        return data as SWOTAnalysis;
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

export const useGenerateSWOT = (projectId: string, competitorId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/projects/${projectId}/competitors/${competitorId}/swot`);
      return data as SWOTAnalysis;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['swot', projectId, competitorId] });
      queryClient.invalidateQueries({ queryKey: ['swot', projectId, 'all'] });
    }
  });
};

export const useGenerateAllSWOT = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/projects/${projectId}/swot/generate-all`);
      return data as SWOTAnalysis[];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['swot', projectId] });
    }
  });
};

export const useProjectSWOTs = (projectId: string) => {
  return useQuery({
    queryKey: ['swot', projectId, 'all'],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/swot`);
      return data as SWOTAnalysis[];
    },
    retry: false
  });
};
