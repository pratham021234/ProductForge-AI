import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  getReports, 
  getReport, 
  createReport, 
  updateReport, 
  updateReportStatus, 
  deleteReport,
  aggregateReport,
  getExecutiveAnalysis,
  generateExecutiveAnalysis,
  updateReportSection,
  getVersions,
  getVersion,
  restoreVersion,
  compareVersions,
  ReportCreate,
  ReportUpdate,
  ReportStatusUpdate,
  ExecutiveAnalysis,
  ReportVersion
} from '@/lib/api/reports';

export const useReports = (projectId: string, page = 1, size = 50) => {
  return useQuery({
    queryKey: ['reports', projectId, page, size],
    queryFn: () => getReports(projectId, page, size),
    enabled: !!projectId,
  });
};

export const useReport = (projectId: string, reportId: string) => {
  return useQuery({
    queryKey: ['report', projectId, reportId],
    queryFn: () => getReport(projectId, reportId),
    enabled: !!projectId && !!reportId,
  });
};

export const useCreateReport = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ projectId, data }: { projectId: string; data: ReportCreate }) => 
      createReport(projectId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['reports', variables.projectId] });
    },
  });
};

export const useUpdateReport = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ projectId, reportId, data }: { projectId: string; reportId: string; data: ReportUpdate }) => 
      updateReport(projectId, reportId, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['reports', variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ['report', variables.projectId, variables.reportId] });
    },
  });
};

export const useUpdateReportStatus = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ projectId, reportId, data }: { projectId: string; reportId: string; data: ReportStatusUpdate }) => 
      updateReportStatus(projectId, reportId, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['reports', variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ['report', variables.projectId, variables.reportId] });
    },
  });
};

export const useDeleteReport = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ projectId, reportId }: { projectId: string; reportId: string }) => 
      deleteReport(projectId, reportId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['reports', variables.projectId] });
    },
  });
};

export const useAggregateReport = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ projectId, reportId }: { projectId: string; reportId: string }) => 
      aggregateReport(projectId, reportId),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['reports', variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ['report', variables.projectId, variables.reportId] });
    },
  });
};

export const useExecutiveAnalysis = (projectId: string, reportId: string) => {
  return useQuery({
    queryKey: ['executive-analysis', projectId, reportId],
    queryFn: () => getExecutiveAnalysis(projectId, reportId),
    enabled: !!projectId && !!reportId,
    refetchInterval: (query) => {
      if (query.state.data?.generation_status === 'PENDING') {
        return 3000;
      }
      return false;
    }
  });
};

export const useGenerateExecutiveAnalysis = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ projectId, reportId }: { projectId: string; reportId: string }) => 
      generateExecutiveAnalysis(projectId, reportId),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['executive-analysis', variables.projectId, variables.reportId] });
    },
  });
};

export const useReportVersions = (projectId: string, reportId: string) => {
  return useQuery({
    queryKey: ['report-versions', projectId, reportId],
    queryFn: () => getVersions(projectId, reportId),
    enabled: !!projectId && !!reportId,
  });
};

export const useUpdateReportSection = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, reportId, sectionKey, data }: { projectId: string; reportId: string; sectionKey: string; data: any }) => 
      updateReportSection(projectId, reportId, sectionKey, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['report', variables.projectId, variables.reportId] });
      queryClient.invalidateQueries({ queryKey: ['report-versions', variables.projectId, variables.reportId] });
    },
  });
};

export const useRestoreReportVersion = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, reportId, versionId }: { projectId: string; reportId: string; versionId: string }) => 
      restoreVersion(projectId, reportId, versionId),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['report', variables.projectId, variables.reportId] });
      queryClient.invalidateQueries({ queryKey: ['report-versions', variables.projectId, variables.reportId] });
    },
  });
};
