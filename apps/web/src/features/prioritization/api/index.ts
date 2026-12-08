import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { FeaturePrioritization, UpdatePrioritizationPayload } from '../types';

export function usePrioritization(projectId: string) {
  return useQuery<FeaturePrioritization[]>({
    queryKey: ['prioritization', projectId],
    queryFn: async () => {
      const { data } = await api.get<FeaturePrioritization[]>(`/prioritization/${projectId}`);
      return data;
    },
    enabled: !!projectId,
  });
}

export function useGeneratePrioritization(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post<FeaturePrioritization[]>(`/prioritization/generate/${projectId}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prioritization', projectId] });
    },
  });
}

export function useRecalculatePrioritization(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post<FeaturePrioritization[]>(`/prioritization/recalculate/${projectId}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prioritization', projectId] });
    },
  });
}

export function useUpdatePrioritization(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ featureId, payload }: { featureId: string; payload: UpdatePrioritizationPayload }) => {
      const { data } = await api.patch<FeaturePrioritization>(`/prioritization/${featureId}`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prioritization', projectId] });
    },
  });
}
