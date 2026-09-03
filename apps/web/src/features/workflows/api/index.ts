import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { WorkflowTelemetryResponse } from '../types';

export function useWorkflowTelemetry(projectId: string) {
  return useQuery<WorkflowTelemetryResponse>({
    queryKey: ['workflow-telemetry', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/workflows/projects/${projectId}`);
      return data;
    },
    enabled: !!projectId,
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 10,
  });
}

export function useRunWorkflow(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload?: { idea?: string; industry?: string }) => {
      const { data } = await api.post(`/workflows/projects/${projectId}/run`, payload || {});
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflow-telemetry', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useResumeWorkflow(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (decision: 'APPROVE' | 'REJECT' | 'REGENERATE') => {
      const { data } = await api.post(`/workflows/projects/${projectId}/resume`, { decision });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflow-telemetry', projectId] });
    },
  });
}
