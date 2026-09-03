import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ReleasePlan } from '../types';

const API_BASE = '/api/v1/projects';

export function useReleasePlan(projectId: string) {
  return useQuery<ReleasePlan>({
    queryKey: ['release-plan', projectId],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/${projectId}/release-plans`);
      if (!res.ok) {
        if (res.status === 404) return null as any;
        throw new Error('Failed to fetch Release Plan');
      }
      return res.json();
    },
    enabled: !!projectId,
  });
}

export function useGenerateReleasePlan(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(`${API_BASE}/${projectId}/release-plans/generate`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to generate Release Plan');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['release-plan', projectId] });
    }
  });
}

export function downloadReleasePlanExport(projectId: string) {
  window.open(`${API_BASE}/${projectId}/release-plans/export`, '_blank');
}
