import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Module5FeaturePriority, Module5PriorityUpdatePayload } from '../types';

const API_BASE = '/api/v1/projects';

export function useModule5Priorities(projectId: string) {
  return useQuery<Module5FeaturePriority[]>({
    queryKey: ['module5-priorities', projectId],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/${projectId}/module5-prioritization`);
      if (!res.ok) throw new Error('Failed to fetch priorities');
      return res.json();
    },
    enabled: !!projectId,
  });
}

export function useGenerateModule5Priorities(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(`${API_BASE}/${projectId}/module5-prioritization/generate`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to generate priorities');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module5-priorities', projectId] });
    }
  });
}

export function useUpdateModule5Priority(projectId: string, featureId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Module5PriorityUpdatePayload) => {
      const res = await fetch(`${API_BASE}/${projectId}/module5-prioritization/${featureId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update priority');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module5-priorities', projectId] });
    }
  });
}

export function exportModule5Priorities(projectId: string, format: 'json' | 'markdown' = 'json') {
  window.open(`${API_BASE}/${projectId}/module5-prioritization/export?format=${format}`, '_blank');
}
