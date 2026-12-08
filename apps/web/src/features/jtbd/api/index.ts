import axios from 'axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { JTBDReport, JTBDGenerationResponse } from '../types';

async function fetchJTBDReport(projectId: string): Promise<JTBDReport> {
  try {
    const { data } = await api.get<JTBDReport>(`/projects/${projectId}/jtbd`);
    return data;
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      return null as unknown as JTBDReport;
    }
    throw new Error('Failed to fetch JTBD report');
  }
}

async function generateJTBDReport(projectId: string): Promise<JTBDGenerationResponse> {
  const { data } = await api.post<JTBDGenerationResponse>(`/projects/${projectId}/jtbd/generate`);
  return data;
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
