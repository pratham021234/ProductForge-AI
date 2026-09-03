import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { JTBDReport, JTBDGenerationResponse } from '../types';

const API_BASE = '/api/v1'; // Assuming there's a proxy or base url logic somewhere
// If next uses a custom fetch client, we should probably use fetch directly with credentials

async function fetchJTBDReport(projectId: string): Promise<JTBDReport> {
  const response = await fetch(`/api/v1/projects/${projectId}/jtbd`, {
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) {
    if (response.status === 404) return null as any;
    throw new Error('Failed to fetch JTBD report');
  }
  return response.json();
}

async function generateJTBDReport(projectId: string): Promise<JTBDGenerationResponse> {
  const response = await fetch(`/api/v1/projects/${projectId}/jtbd/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) throw new Error('Failed to generate JTBD report');
  return response.json();
}

export function useJTBDReport(projectId: string) {
  return useQuery({
    queryKey: ['jtbd', projectId],
    queryFn: () => fetchJTBDReport(projectId),
    enabled: !!projectId,
  });
}

export function useGenerateJTBD() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (projectId: string) => generateJTBDReport(projectId),
    onSuccess: (data, projectId) => {
      queryClient.setQueryData(['jtbd', projectId], data.report);
      queryClient.invalidateQueries({ queryKey: ['jtbd', projectId] });
    },
  });
}
