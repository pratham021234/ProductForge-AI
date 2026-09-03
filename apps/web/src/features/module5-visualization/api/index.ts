import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Module5VisualizationResponse, VisFeature } from '../types';

export function useModule5Visualization(projectId: string) {
  return useQuery<Module5VisualizationResponse>({
    queryKey: ['module5-visualization', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/module5-visualization`);
      return data as Module5VisualizationResponse;
    },
    enabled: !!projectId,
    staleTime: 1000 * 60 * 2,
  });
}

export function useUpdateFeaturePriority(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      featureId,
      payload,
    }: {
      featureId: string;
      payload: Partial<{
        moscow_category: string;
        rice_reach: number;
        rice_impact: number;
        rice_confidence: number;
        rice_effort: number;
        ice_impact: number;
        ice_confidence: number;
        ice_ease: number;
      }>;
    }) => {
      const { data } = await api.put(
        `/projects/${projectId}/module5-prioritization/${featureId}`,
        payload
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module5-visualization', projectId] });
      queryClient.invalidateQueries({ queryKey: ['module5-priorities', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useGenerateModule5Priorities(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/projects/${projectId}/module5-prioritization/generate`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module5-visualization', projectId] });
      queryClient.invalidateQueries({ queryKey: ['module5-priorities', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
