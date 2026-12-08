import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Module5Report, ReportExport } from '../types';

export function useReports(projectId: string) {
  const query = useQuery<Module5Report[]>({
    queryKey: ['module5-reports', projectId],
    queryFn: async () => {
      const { data } = await api.get<Module5Report[]>(`/projects/${projectId}/module5-reports`);
      return data;
    },
    enabled: !!projectId,
  });
  return { ...query, mutate: query.refetch };
}

export function useGenerateReport(projectId: string) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.post<Module5Report>(`/projects/${projectId}/module5-reports/generate`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module5-reports', projectId] });
    },
  });
  return {
    ...mutation,
    trigger: () => mutation.mutateAsync(),
    isMutating: mutation.isPending,
  };
}

export function useExportReport(projectId: string, reportId: string) {
  const mutation = useMutation({
    mutationFn: async ({ format }: { format: string }) => {
      const { data } = await api.post<ReportExport>(
        `/projects/${projectId}/module5-reports/${reportId}/export/${format}`
      );
      return data;
    },
  });
  return {
    ...mutation,
    trigger: (arg: { format: string }) => mutation.mutateAsync(arg),
    isMutating: mutation.isPending,
  };
}
