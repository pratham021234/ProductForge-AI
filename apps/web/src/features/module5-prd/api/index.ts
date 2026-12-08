import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Module5FeaturePRD, GeneratePRDRequestPayload } from '../types';

export function useModule5PRDs(projectId: string) {
  return useQuery<Module5FeaturePRD[]>({
    queryKey: ['module5-prds', projectId],
    queryFn: async () => {
      const { data } = await api.get<Module5FeaturePRD[]>(`/projects/${projectId}/module5-prds`);
      return data;
    },
    enabled: !!projectId,
  });
}

export function useModule5PRD(prdId: string | null) {
  return useQuery<Module5FeaturePRD>({
    queryKey: ['module5-prd', prdId],
    queryFn: async () => {
      const { data } = await api.get<Module5FeaturePRD>(`/module5-prds/${prdId}`);
      return data;
    },
    enabled: !!prdId,
  });
}

export function useGenerateModule5PRD(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: GeneratePRDRequestPayload) => {
      const { data } = await api.post<Module5FeaturePRD>(
        `/projects/${projectId}/module5-prds/generate`,
        payload
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module5-prds', projectId] });
    },
  });
}

export function useRegenerateModule5PRD() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (prdId: string) => {
      const { data } = await api.post<Module5FeaturePRD>(`/module5-prds/${prdId}/regenerate`);
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['module5-prd', data.id] });
      queryClient.invalidateQueries({ queryKey: ['module5-prds', data.project_id] });
    },
  });
}

export function useDeleteModule5PRD(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (prdId: string) => {
      const { data } = await api.delete(`/module5-prds/${prdId}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module5-prds', projectId] });
    },
  });
}
