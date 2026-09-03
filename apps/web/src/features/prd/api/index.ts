import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PRDDocument } from '../types';

const API_BASE = '/api/v1/projects';

export function usePRDDocument(projectId: string) {
  return useQuery<PRDDocument>({
    queryKey: ['prd-document', projectId],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/${projectId}/prd`);
      if (!res.ok) {
        if (res.status === 404) return null as any;
        throw new Error('Failed to fetch PRD');
      }
      return res.json();
    },
    enabled: !!projectId,
  });
}

export function useGeneratePRD(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(`${API_BASE}/${projectId}/prd/generate`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to generate PRD');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prd-document', projectId] });
    }
  });
}

export function useRegeneratePRD(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (prdId: string) => {
      const res = await fetch(`/api/v1/prd/${prdId}/regenerate`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to regenerate PRD');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prd-document', projectId] });
    }
  });
}

// Simple export helper
export function downloadPRDMarkdown(prdId: string) {
  window.open(`/api/v1/prd/${prdId}/export/markdown`, '_blank');
}
