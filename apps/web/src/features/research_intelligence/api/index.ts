import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { UnifiedDashboardResponse, DashboardGenerationResponse, ResearchInsight } from '../types';

async function fetchDashboard(projectId: string): Promise<UnifiedDashboardResponse> {
  const response = await fetch(`/api/v1/research/${projectId}/dashboard`);
  if (!response.ok) {
    if (response.status === 404) return null as any;
    throw new Error('Failed to fetch dashboard');
  }
  return response.json();
}

async function generateInsights(projectId: string): Promise<DashboardGenerationResponse> {
  const response = await fetch(`/api/v1/research/${projectId}/dashboard/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) throw new Error('Failed to generate insights');
  return response.json();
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
