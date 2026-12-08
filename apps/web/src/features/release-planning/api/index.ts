import axios from 'axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ReleasePlan } from '../types';

export function useReleasePlan(projectId: string) {
  return useQuery<ReleasePlan>({
    queryKey: ['release-plan', projectId],
    queryFn: async () => {
      try {
        const { data } = await api.get<ReleasePlan>(`/projects/${projectId}/release-plans`);
        return data;
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          return null as unknown as ReleasePlan;
        }
        throw new Error('Failed to fetch Release Plan');
      }
    },
    enabled: !!projectId,
  });
}

export function useGenerateReleasePlan(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post<ReleasePlan>(`/projects/${projectId}/release-plans/generate`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['release-plan', projectId] });
    },
  });
}

export async function downloadReleasePlanExport(projectId: string) {
  const res = await api.get(`/projects/${projectId}/release-plans/export`, { responseType: 'blob' });
  const blob = res.data instanceof Blob ? res.data : new Blob([res.data]);
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `release-plan-${projectId}.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}
