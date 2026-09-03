import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ArchitectureData } from '../types';

export function useArchitectureData(projectId: string) {
  return useQuery<ArchitectureData>({
    queryKey: ['architecture', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/research/architecture/${projectId}`);
      return data as ArchitectureData;
    },
    enabled: !!projectId,
    staleTime: 1000 * 60 * 2,
  });
}

export function useUpdateArchitecture(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (updatedData: Partial<ArchitectureData>) => {
      const { data } = await api.put(`/research/architecture/${projectId}`, updatedData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['architecture', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useGenerateArchitecture(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/research/architecture/${projectId}/generate`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['architecture', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export async function fetchArchitectureExport(
  projectId: string,
  format: 'markdown' | 'json' | 'openapi' = 'markdown'
) {
  const { data } = await api.get(`/research/architecture/${projectId}/export?format=${format}`);
  return data;
}
