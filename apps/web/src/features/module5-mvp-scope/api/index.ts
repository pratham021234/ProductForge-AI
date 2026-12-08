import axios from 'axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Module5MVPScope } from '../types';

export function useModule5MVPScope(projectId: string) {
  return useQuery<Module5MVPScope>({
    queryKey: ['module5-mvp-scope', projectId],
    queryFn: async () => {
      try {
        const { data } = await api.get<Module5MVPScope>(`/projects/${projectId}/module5-mvp-scope`);
        return data;
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          return null as unknown as Module5MVPScope;
        }
        throw new Error('Failed to fetch MVP scope');
      }
    },
    enabled: !!projectId,
  });
}

export function useGenerateModule5MVPScope(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post<Module5MVPScope>(`/projects/${projectId}/module5-mvp-scope/generate`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module5-mvp-scope', projectId] });
    },
  });
}

export async function exportModule5MVPScope(projectId: string, format: 'json' | 'markdown' = 'json') {
  const res = await api.get(`/projects/${projectId}/module5-mvp-scope/export?format=${format}`, {
    responseType: 'blob',
  });
  const blob = res.data instanceof Blob ? res.data : new Blob([JSON.stringify(res.data, null, 2)]);
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mvp-scope-${projectId}.${format === 'markdown' ? 'md' : 'json'}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}
