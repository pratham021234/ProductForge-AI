import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Module5MVPScope } from '../types';

const API_BASE = '/api/v1/projects';

export function useModule5MVPScope(projectId: string) {
  return useQuery<Module5MVPScope>({
    queryKey: ['module5-mvp-scope', projectId],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/${projectId}/module5-mvp-scope`);
      if (!res.ok) {
        if (res.status === 404) return null as any;
        throw new Error('Failed to fetch MVP scope');
      }
      return res.json();
    },
    enabled: !!projectId,
  });
}

export function useGenerateModule5MVPScope(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(`${API_BASE}/${projectId}/module5-mvp-scope/generate`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to generate MVP scope');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module5-mvp-scope', projectId] });
    }
  });
}

export function exportModule5MVPScope(projectId: string, format: 'json' | 'markdown' = 'json') {
  window.open(`${API_BASE}/${projectId}/module5-mvp-scope/export?format=${format}`, '_blank');
}
