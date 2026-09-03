import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FeaturePrioritization, UpdatePrioritizationPayload } from '../types';

const API_BASE = '/api/v1/prioritization';

export function usePrioritization(projectId: string) {
  return useQuery<FeaturePrioritization[]>({
    queryKey: ['prioritization', projectId],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/${projectId}`);
      if (!res.ok) throw new Error('Failed to fetch prioritization');
      return res.json();
    },
    enabled: !!projectId,
  });
}

export function useGeneratePrioritization(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(`${API_BASE}/generate/${projectId}`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to generate prioritization');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prioritization', projectId] });
    }
  });
}

export function useRecalculatePrioritization(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(`${API_BASE}/recalculate/${projectId}`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to recalculate prioritization');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prioritization', projectId] });
    }
  });
}

export function useUpdatePrioritization(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ featureId, payload }: { featureId: string, payload: UpdatePrioritizationPayload }) => {
      const res = await fetch(`${API_BASE}/${featureId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to update prioritization');
      return res.json();
    },
    // Optimistic update could go here, but for now we just invalidate
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prioritization', projectId] });
    }
  });
}
