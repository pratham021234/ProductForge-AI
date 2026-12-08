import axios from 'axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PRDDocument } from '../types';

export function usePRDDocument(projectId: string) {
  return useQuery<PRDDocument>({
    queryKey: ['prd-document', projectId],
    queryFn: async () => {
      try {
        const { data } = await api.get<PRDDocument>(`/projects/${projectId}/prd`);
        return data;
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          return null as unknown as PRDDocument;
        }
        throw new Error('Failed to fetch PRD');
      }
    },
    enabled: !!projectId,
  });
}

export function useGeneratePRD(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post<PRDDocument>(`/projects/${projectId}/prd/generate`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prd-document', projectId] });
    },
  });
}

export function useRegeneratePRD(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (prdId: string) => {
      const { data } = await api.post<PRDDocument>(`/prd/${prdId}/regenerate`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prd-document', projectId] });
    },
  });
}

export async function downloadPRDMarkdown(prdId: string) {
  const res = await api.get(`/prd/${prdId}/export/markdown`, { responseType: 'blob' });
  const blob = res.data instanceof Blob ? res.data : new Blob([res.data], { type: 'text/markdown' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `prd-${prdId}.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}
