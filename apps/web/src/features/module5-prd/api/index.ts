import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Module5FeaturePRD, GeneratePRDRequestPayload } from '../types';

const API_BASE = '/api/v1';

export function useModule5PRDs(projectId: string) {
  return useQuery<Module5FeaturePRD[]>({
    queryKey: ['module5-prds', projectId],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/projects/${projectId}/module5-prds`);
      if (!res.ok) throw new Error('Failed to fetch PRDs');
      return res.json();
    },
    enabled: !!projectId,
  });
}

export function useModule5PRD(prdId: string | null) {
  return useQuery<Module5FeaturePRD>({
    queryKey: ['module5-prd', prdId],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/module5-prds/${prdId}`);
      if (!res.ok) throw new Error('Failed to fetch PRD');
      return res.json();
    },
    enabled: !!prdId,
  });
}

export function useGenerateModule5PRD(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: GeneratePRDRequestPayload) => {
      const res = await fetch(`${API_BASE}/projects/${projectId}/module5-prds/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to generate PRD');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module5-prds', projectId] });
    }
  });
}

export function useRegenerateModule5PRD() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (prdId: string) => {
      const res = await fetch(`${API_BASE}/module5-prds/${prdId}/regenerate`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to regenerate PRD');
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['module5-prd', data.id] });
      queryClient.invalidateQueries({ queryKey: ['module5-prds', data.project_id] });
    }
  });
}

export function useDeleteModule5PRD(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (prdId: string) => {
      const res = await fetch(`${API_BASE}/module5-prds/${prdId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete PRD');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module5-prds', projectId] });
    }
  });
}
