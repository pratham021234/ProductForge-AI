import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Module5MVPPlan } from '../types';

const API_BASE = '/api/v1/projects';

export function useModule5MVP(projectId: string) {
  return useQuery<Module5MVPPlan>({
    queryKey: ['module5-mvp', projectId],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/${projectId}/module5-mvp`);
      if (!res.ok) {
        if (res.status === 404) return null as any;
        throw new Error('Failed to fetch Module 5 MVP Plan');
      }
      return res.json();
    },
    enabled: !!projectId,
  });
}

export function useGenerateModule5MVP(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(`${API_BASE}/${projectId}/module5-mvp/generate`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to generate Module 5 MVP Plan');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module5-mvp', projectId] });
    }
  });
}
