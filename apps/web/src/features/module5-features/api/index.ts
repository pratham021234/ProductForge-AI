import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Module5ExtractedFeature } from '../types';

export function useModule5Features(projectId: string) {
  return useQuery<Module5ExtractedFeature[]>({
    queryKey: ['module5-features', projectId],
    queryFn: async () => {
      const { data } = await api.get<Module5ExtractedFeature[]>(`/projects/${projectId}/module5-features`);
      return data;
    },
    enabled: !!projectId,
  });
}

export function useGenerateModule5Features(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/projects/${projectId}/module5-features/generate`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module5-features', projectId] });
    },
  });
}

export function useDeleteModule5Features(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.delete(`/projects/${projectId}/module5-features`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module5-features', projectId] });
    },
  });
}
