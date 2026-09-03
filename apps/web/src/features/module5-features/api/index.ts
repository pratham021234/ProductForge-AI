import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Module5ExtractedFeature } from '../types';

const API_BASE = '/api/v1/projects';

export function useModule5Features(projectId: string) {
  return useQuery<Module5ExtractedFeature[]>({
    queryKey: ['module5-features', projectId],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/${projectId}/module5-features`);
      if (!res.ok) throw new Error('Failed to fetch features');
      return res.json();
    },
    enabled: !!projectId,
  });
}

export function useGenerateModule5Features(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(`${API_BASE}/${projectId}/module5-features/generate`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to generate features');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module5-features', projectId] });
    }
  });
}

export function useDeleteModule5Features(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(`${API_BASE}/${projectId}/module5-features`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete features');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module5-features', projectId] });
    }
  });
}
