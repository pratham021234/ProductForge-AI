import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ReportItem, ReportVersion, ReportAnalytics } from '../types';

export function useReportsList(projectId: string) {
  return useQuery<{ items: ReportItem[]; total: number }>({
    queryKey: ['reports', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/reports`);
      return data;
    },
    enabled: !!projectId,
    staleTime: 1000 * 60 * 2,
  });
}

export function useReportDetail(projectId: string, reportId: string) {
  return useQuery<ReportItem>({
    queryKey: ['report', projectId, reportId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/reports/${reportId}`);
      return data;
    },
    enabled: !!projectId && !!reportId,
    staleTime: 1000 * 60 * 2,
  });
}

export function useCreateReport(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { name: string; title: string; description?: string; tags?: string[] }) => {
      const { data } = await api.post(`/projects/${projectId}/reports`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useAggregateReport(projectId: string, reportId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/projects/${projectId}/reports/${reportId}/aggregate`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['report', projectId, reportId] });
      queryClient.invalidateQueries({ queryKey: ['reports', projectId] });
    },
  });
}

export function useReportVersions(projectId: string, reportId: string) {
  return useQuery<ReportVersion[]>({
    queryKey: ['report-versions', projectId, reportId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/reports/${reportId}/versions`);
      return data;
    },
    enabled: !!projectId && !!reportId,
  });
}

export function useRestoreVersion(projectId: string, reportId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (versionId: string) => {
      const { data } = await api.post(`/projects/${projectId}/reports/${reportId}/versions/${versionId}/restore`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['report', projectId, reportId] });
      queryClient.invalidateQueries({ queryKey: ['report-versions', projectId, reportId] });
    },
  });
}

export function useReportShare(projectId: string, reportId: string) {
  return useQuery<{ enabled: boolean; share_url: string | null }>({
    queryKey: ['report-share', projectId, reportId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/reports/${reportId}/share`);
      return data;
    },
    enabled: !!projectId && !!reportId,
  });
}

export function useToggleShare(projectId: string, reportId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (enable: boolean) => {
      if (enable) {
        const { data } = await api.post(`/projects/${projectId}/reports/${reportId}/share`);
        return data;
      } else {
        const { data } = await api.delete(`/projects/${projectId}/reports/${reportId}/share`);
        return data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['report-share', projectId, reportId] });
    },
  });
}

export async function fetchReportExport(
  projectId: string,
  reportId: string,
  format: 'markdown' | 'json' | 'pdf' = 'markdown'
) {
  const response = await api.get(`/projects/${projectId}/reports/${reportId}/export/${format}`, {
    responseType: format === 'pdf' ? 'blob' : 'text',
  });
  return response.data;
}
