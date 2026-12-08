import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Module5FeaturePriority, Module5PriorityUpdatePayload } from '../types';

export function useModule5Priorities(projectId: string) {
  return useQuery<Module5FeaturePriority[]>({
    queryKey: ['module5-priorities', projectId],
    queryFn: async () => {
      const { data } = await api.get<Module5FeaturePriority[]>(
        `/projects/${projectId}/module5-prioritization`
      );
      return data;
    },
    enabled: !!projectId,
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
      queryClient.invalidateQueries({ queryKey: ['module5-priorities', projectId] });
    },
  });
}

export function useUpdateModule5Priority(projectId: string, featureId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Module5PriorityUpdatePayload) => {
      const { data } = await api.put(
        `/projects/${projectId}/module5-prioritization/${featureId}`,
        payload
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module5-priorities', projectId] });
    },
  });
}

export async function exportModule5Priorities(projectId: string, format: 'json' | 'markdown' = 'json') {
  const res = await api.get(`/projects/${projectId}/module5-prioritization/export?format=${format}`, {
    responseType: 'blob',
  });
  const blob = res.data instanceof Blob ? res.data : new Blob([JSON.stringify(res.data, null, 2)]);
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `prioritization-${projectId}.${format === 'markdown' ? 'md' : 'json'}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}
