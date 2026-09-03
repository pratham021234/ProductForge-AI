import api from './client';

export type ReportStatus = 'DRAFT' | 'AGGREGATING' | 'GENERATING' | 'COMPLETED' | 'PARTIAL' | 'FAILED' | string;

export interface Report {
  id: string;
  project_id: string;
  name: string;
  title: string;
  description?: string;
  status: ReportStatus;
  current_version: number;
  completion_percentage: number;
  sections: Record<string, any>;
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
  created_by?: string;
  updated_by?: string;
}

export interface ReportCreate {
  name: string;
  title: string;
  description?: string;
  tags?: string[];
}

export interface ReportUpdate {
  name?: string;
  title?: string;
  description?: string;
  metadata?: Record<string, any>;
}

export interface ExecutiveAnalysis {
  id: string;
  report_id: string;
  overall_score?: number;
  decision?: string;
  confidence?: string;
  generation_status: 'PENDING' | 'COMPLETED' | 'FAILED';
  executive_summary?: string;
  score_breakdown?: Record<string, number>;
  opportunities?: any[];
  risks?: any[];
  strategic_recommendations?: any[];
  product_positioning?: Record<string, string>;
  why_product_could_win?: string;
  why_product_could_fail?: string;
  recommended_next_steps?: any[];
  created_at: string;
  updated_at: string;
}

export interface ReportStatusUpdate {
  status: ReportStatus;
}

export interface ReportListResponse {
  items: Report[];
  total: number;
  page: number;
  size: number;
}

export const createReport = async (projectId: string, data: ReportCreate): Promise<Report> => {
  const response = await api.post(`/projects/${projectId}/reports`, data);
  return response.data;
};

export const getReports = async (projectId: string, page = 1, size = 50): Promise<ReportListResponse> => {
  const response = await api.get(`/projects/${projectId}/reports`, { params: { page, size } });
  return response.data;
};

export const getReport = async (projectId: string, reportId: string): Promise<Report> => {
  const response = await api.get(`/projects/${projectId}/reports/${reportId}`);
  return response.data;
};

export const updateReport = async (projectId: string, reportId: string, data: ReportUpdate): Promise<Report> => {
  const response = await api.patch(`/projects/${projectId}/reports/${reportId}`, data);
  return response.data;
};

export const updateReportStatus = async (projectId: string, reportId: string, data: ReportStatusUpdate): Promise<Report> => {
  const response = await api.patch(`/projects/${projectId}/reports/${reportId}/status`, data);
  return response.data;
};

export const aggregateReport = async (projectId: string, reportId: string): Promise<Report> => {
  const response = await api.post(`/projects/${projectId}/reports/${reportId}/aggregate`);
  return response.data;
};

export const deleteReport = async (projectId: string, reportId: string): Promise<void> => {
  await api.delete(`/projects/${projectId}/reports/${reportId}`);
};

export const getExecutiveAnalysis = async (projectId: string, reportId: string): Promise<ExecutiveAnalysis> => {
  const response = await api.get(`/projects/${projectId}/reports/${reportId}/executive-analysis`);
  return response.data;
};

export const generateExecutiveAnalysis = async (projectId: string, reportId: string): Promise<ExecutiveAnalysis> => {
  const response = await api.post(`/projects/${projectId}/reports/${reportId}/executive-analysis`);
  return response.data;
};

// --- VERSIONING & EDITING ---

export interface ReportVersion {
  id: string;
  report_id: string;
  version_number: number;
  version_label?: string;
  status: string;
  change_summary?: string;
  created_at: string;
  sections?: Record<string, any>;
  executive_analysis?: any;
}

export const getVersions = async (projectId: string, reportId: string): Promise<ReportVersion[]> => {
  const response = await api.get(`/projects/${projectId}/reports/${reportId}/versions`);
  return response.data;
};

export const getVersion = async (projectId: string, reportId: string, versionId: string): Promise<ReportVersion> => {
  const response = await api.get(`/projects/${projectId}/reports/${reportId}/versions/${versionId}`);
  return response.data;
};

export const restoreVersion = async (projectId: string, reportId: string, versionId: string): Promise<ReportVersion> => {
  const response = await api.post(`/projects/${projectId}/reports/${reportId}/versions/${versionId}/restore`);
  return response.data;
};

export const compareVersions = async (projectId: string, reportId: string, v1_id: string, v2_id: string): Promise<any> => {
  const response = await api.post(`/projects/${projectId}/reports/${reportId}/versions/compare`, { v1_id, v2_id });
  return response.data;
};

export const updateReportSection = async (projectId: string, reportId: string, sectionKey: string, data: any): Promise<Report> => {
  const response = await api.patch(`/projects/${projectId}/reports/${reportId}/sections/${sectionKey}`, { data });
  return response.data;
};
