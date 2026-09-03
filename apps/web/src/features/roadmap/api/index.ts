import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { RoadmapData } from '../types';

export function useRoadmapData(projectId: string) {
  return useQuery<RoadmapData>({
    queryKey: ['roadmap', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/research/roadmap/${projectId}`);
      return data as RoadmapData;
    },
    enabled: !!projectId,
    staleTime: 1000 * 60 * 2,
  });
}

export function useUpdateRoadmap(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (updatedData: Partial<RoadmapData>) => {
      const { data } = await api.put(`/research/roadmap/${projectId}`, updatedData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useGenerateRoadmap(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/research/roadmap/${projectId}/generate`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export async function fetchRoadmapExport(projectId: string, format: 'markdown' | 'json' | 'csv' = 'markdown') {
  const { data } = await api.get(`/research/roadmap/${projectId}/export?format=${format}`);
  return data;
}
