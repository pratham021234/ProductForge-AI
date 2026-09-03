import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import { api } from '@/lib/api-client';
import { Module5Report, ReportExport } from '../types';

// Get all reports
export function useReports(projectId: string) {
  return useSWR<Module5Report[]>(
    projectId ? `/projects/${projectId}/module5-reports` : null,
    (url: string) => api.get(url).then(res => res.data)
  );
}

// Generate new report
export function useGenerateReport(projectId: string) {
  return useSWRMutation(
    `/projects/${projectId}/module5-reports/generate`,
    (url: string) => api.post(url).then(res => res.data as Module5Report)
  );
}

// Trigger an export (PDF, MD, JSON)
export function useExportReport(projectId: string, reportId: string) {
  return useSWRMutation(
    `/projects/${projectId}/module5-reports/${reportId}/export`,
    (url: string, { arg }: { arg: { format: string } }) => 
      api.post(`${url}/${arg.format}`).then(res => res.data as ReportExport)
  );
}
