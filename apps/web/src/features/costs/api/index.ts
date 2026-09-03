import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { CostEstimationData } from '../types';

export function useCostData(projectId: string) {
  return useQuery<CostEstimationData>({
    queryKey: ['costs', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/costs/${projectId}`);
      return data as CostEstimationData;
    },
    enabled: !!projectId,
    staleTime: 1000 * 60 * 2,
  });
}

export function useUpdateCost(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (updatedData: Partial<CostEstimationData>) => {
      const { data } = await api.put(`/costs/${projectId}`, updatedData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['costs', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useGenerateCost(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/costs/${projectId}/generate`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['costs', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export async function fetchCostExport(
  projectId: string,
  format: 'markdown' | 'json' = 'markdown'
) {
  const { data } = await api.get(`/costs/${projectId}/export?format=${format}`);
  return data;
}
