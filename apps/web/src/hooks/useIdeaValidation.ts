import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export interface ScoreMetricItem {
  key: string;
  name: string;
  score: number;
  max_score: number;
  percentage: number;
  severity: 'optimal' | 'healthy' | 'moderate' | 'high' | 'critical';
  color: 'emerald' | 'indigo' | 'amber' | 'rose';
  confidence: number;
  description: string;
  reasoning: string;
  benchmark_comparison: string;
  trend: 'up' | 'down' | 'stable';
  delta?: string | null;
}

export interface ValidationScoreBreakdown {
  overall_validation_score: number;
  market_score: number;
  pain_score: number;
  competition_score: number;
  demand_score: number;
  risk_score: number;
  confidence_score: number;
  metrics: ScoreMetricItem[];
}

export interface ValidationVersionItem {
  id: string;
  version_number: number;
  created_at: string;
  mode: 'quick' | 'standard' | 'deep' | string;
  validation_score: number;
  market_score: number;
  pain_score: number;
  competition_score: number;
  demand_score: number;
  risk_score: number;
  confidence_score: number;
  change_summary?: string | null;
  executive_summary?: string | null;
  strengths?: string[];
  risks?: string[];
  suggestions?: string[];
  inputs?: Record<string, any> | null;
}

export interface ValidationComparisonResponse {
  source_version: ValidationVersionItem;
  target_version: ValidationVersionItem;
  score_deltas: Record<string, number>;
  new_insights: string[];
  removed_insights: string[];
  improved_metrics: string[];
  regressed_metrics: string[];
  summary: string;
}

export interface TrendPoint {
  version: number;
  date: string;
  timestamp: string;
  validation_score: number;
  market_score: number;
  pain_score: number;
  demand_score: number;
  risk_score: number;
  confidence: number;
}

export interface ValidationTrendsResponse {
  points: TrendPoint[];
  score_improvement_percentage: number;
  risk_reduction_percentage: number;
  trend_direction: 'improving' | 'declining' | 'stable';
  total_versions: number;
}

export interface RegenerateValidationRequest {
  mode?: 'quick' | 'standard' | 'deep';
  idea_title?: string;
  industry?: string;
  country?: string;
  customer_segment?: string;
  problem_description?: string;
  target_users?: string;
  notes?: string;
}

export interface PaginatedValidationVersionsResponse {
  items: ValidationVersionItem[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface IdeaValidationDetailResponse {
  id: string;
  project_id: string;
  validation_score: number;
  market_score: number;
  pain_score: number;
  competition_score: number;
  demand_score: number;
  risk_score: number;
  confidence_score: number;
  current_version_number: number;
  executive_summary?: string;
  strengths?: string[];
  risks?: string[];
  suggestions?: string[];
  score_breakdown?: ValidationScoreBreakdown;
  recent_versions?: ValidationVersionItem[];
  trends?: ValidationTrendsResponse;
  created_at: string;
  updated_at: string;
}

export const useValidation = (projectId: string) => {
  return useQuery<IdeaValidationDetailResponse>({
    queryKey: ['validation', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/validation`);
      return data;
    },
    enabled: Boolean(projectId),
    staleTime: 1000 * 60 * 2, // 2 mins cache
  });
};

export const useAnalyzeValidation = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation<IdeaValidationDetailResponse, Error, RegenerateValidationRequest | undefined>({
    mutationFn: async (payload) => {
      const { data } = await api.post(`/projects/${projectId}/validation/analyze`, payload || {});
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['validation', projectId] });
      queryClient.invalidateQueries({ queryKey: ['validation-versions', projectId] });
      queryClient.invalidateQueries({ queryKey: ['validation-trends', projectId] });
      queryClient.invalidateQueries({ queryKey: ['validation-comparison', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
};

export const useValidationVersions = (
  projectId: string,
  params?: { page?: number; size?: number }
) => {
  const page = params?.page || 1;
  const size = params?.size || 10;
  return useQuery<PaginatedValidationVersionsResponse>({
    queryKey: ['validation-versions', projectId, page, size],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/validation/versions`, {
        params: { page, size },
      });
      return data;
    },
    enabled: Boolean(projectId),
  });
};

export const useValidationVersion = (projectId: string, versionId?: string | null) => {
  return useQuery<ValidationVersionItem>({
    queryKey: ['validation-version', projectId, versionId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/validation/versions/${versionId}`);
      return data;
    },
    enabled: Boolean(projectId && versionId),
  });
};

export const useRestoreValidationVersion = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation<IdeaValidationDetailResponse, Error, { versionId: string }>({
    mutationFn: async ({ versionId }) => {
      const { data } = await api.post(`/projects/${projectId}/validation/versions/${versionId}/restore`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['validation', projectId] });
      queryClient.invalidateQueries({ queryKey: ['validation-versions', projectId] });
      queryClient.invalidateQueries({ queryKey: ['validation-trends', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
};

export const useValidationComparison = (
  projectId: string,
  sourceId?: string | null,
  targetId?: string | null
) => {
  return useQuery<ValidationComparisonResponse>({
    queryKey: ['validation-comparison', projectId, sourceId, targetId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/validation/compare`, {
        params: {
          ...(sourceId ? { source_id: sourceId } : {}),
          ...(targetId ? { target_id: targetId } : {}),
        },
      });
      return data;
    },
    enabled: Boolean(projectId),
  });
};

export const useValidationTrends = (projectId: string) => {
  return useQuery<ValidationTrendsResponse>({
    queryKey: ['validation-trends', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/validation/trends`);
      return data;
    },
    enabled: Boolean(projectId),
  });
};
