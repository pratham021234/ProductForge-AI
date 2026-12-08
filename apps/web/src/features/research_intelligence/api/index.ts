import axios from 'axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { UnifiedDashboardResponse, DashboardGenerationResponse } from '../types';

async function fetchDashboard(projectId: string): Promise<UnifiedDashboardResponse> {
  try {
    const { data } = await api.get<UnifiedDashboardResponse>(`/research/${projectId}/dashboard`);
    return data;
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      return null as unknown as UnifiedDashboardResponse;
    }
    throw new Error('Failed to fetch dashboard');
  }
}

async function generateInsights(projectId: string): Promise<DashboardGenerationResponse> {
  const { data } = await api.post<DashboardGenerationResponse>(`/research/${projectId}/dashboard/generate`);
  return data;
}

export function useResearchDashboard(projectId: string) {
  return useQuery({
    queryKey: ['research-dashboard', projectId],
    queryFn: () => fetchDashboard(projectId),
    enabled: !!projectId,
  });
}

export function useGenerateInsights() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (projectId: string) => generateInsights(projectId),
    onSuccess: (_, projectId) => {
      queryClient.invalidateQueries({ queryKey: ['research-dashboard', projectId] });
    },
  });
}
