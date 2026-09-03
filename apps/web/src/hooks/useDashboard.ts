import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useWorkspaceStore } from '../stores/workspace';

export interface HealthScoreComponent {
  id: string;
  name: string;
  score: number;
  weight: number;
  status: 'Completed' | 'In Progress' | 'Not Started' | 'Needs Attention';
  findings?: string;
}

export interface ProjectHealthScore {
  overall_score: number;
  status: 'Excellent' | 'Healthy' | 'At Risk' | 'Incomplete';
  status_color: 'emerald' | 'indigo' | 'amber' | 'rose';
  completion_percentage: number;
  components: HealthScoreComponent[];
  last_updated?: string;
  summary?: string;
}

export interface ModuleProgressItem {
  id: string;
  name: string;
  status: 'Not Started' | 'In Progress' | 'Completed' | 'Blocked';
  completion_percentage: number;
  last_updated?: string;
  route_path: string;
  summary_text?: string;
  icon: string;
  action_label: string;
}

export interface ModulesProgressSummary {
  completed_modules: number;
  total_modules: number;
  overall_percentage: number;
  modules: ModuleProgressItem[];
}

export interface WorkflowStageItem {
  id: string;
  name: string;
  stage_number: number;
  status: 'Completed' | 'In Progress' | 'Waiting' | 'Blocked';
  completion_percentage: number;
  dependency_status: string;
  is_blocked: boolean;
  dependencies_met: boolean;
  prerequisites: string[];
  route_path: string;
}

export interface WorkflowTrackingResponse {
  current_stage_index: number;
  stages: WorkflowStageItem[];
  overall_status: string;
}

export interface AIInsightItem {
  id: string;
  type: 'Opportunity' | 'Risk' | 'Recommendation' | 'Strategy' | 'Benchmark';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  title: string;
  description: string;
  recommendation: string;
  confidence_score: number;
  module: string;
  action_label?: string;
  action_url?: string;
  created_at: string;
  is_dismissed?: boolean;
  is_saved?: boolean;
}

export interface ExecutiveMetric {
  key: string;
  title: string;
  value: number;
  delta: string;
  trend: 'up' | 'down' | 'neutral';
  description?: string;
  icon?: string;
}

export interface MetricCards {
  total_projects: number;
  total_reports: number;
  total_analyses: number;
  organization_members: number;
  total_personas: number;
  total_competitors: number;
  total_roadmaps: number;
  total_architectures: number;
  total_predictions: number;
  executive_metrics: ExecutiveMetric[];
}

export interface ActivityItem {
  id: string;
  action: string;
  category: string;
  description?: string;
  metadata_?: Record<string, any>;
  created_at: string;
  user_name?: string;
  user_avatar?: string;
  project_id?: string;
  project_name?: string;
}

export interface PaginatedActivityResponse {
  items: ActivityItem[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface UsageStat {
  date: string;
  projects: number;
  reports: number;
  analyses: number;
  ai_runs: number;
}

export interface DashboardResponse {
  metrics: MetricCards;
  health_score: ProjectHealthScore;
  modules_progress: ModulesProgressSummary;
  workflow_tracking: WorkflowTrackingResponse;
  ai_insights: AIInsightItem[];
  recent_activity: ActivityItem[];
  usage_analytics: UsageStat[];
  active_project_id?: string;
  active_project_name?: string;
}

export interface DashboardSummary {
  total_competitors: number;
  average_pricing: number;
  market_gap_count: number;
  opportunity_score: number;
  differentiation_score: number;
  competition_intensity: string;
}

export interface UseDashboardOptions {
  projectId?: string;
}

export const useDashboardData = (options: UseDashboardOptions = {}) => {
  const activeWorkspaceId = useWorkspaceStore((state) => state.activeWorkspaceId);
  const { projectId } = options;

  return useQuery({
    queryKey: ['dashboard', 'overview', activeWorkspaceId, projectId],
    queryFn: async () => {
      if (!activeWorkspaceId) return null;
      const params = new URLSearchParams({ organization_id: activeWorkspaceId });
      if (projectId) {
        params.append('project_id', projectId);
      }
      const { data } = await api.get(`/dashboard/overview?${params.toString()}`);
      return data as DashboardResponse;
    },
    enabled: !!activeWorkspaceId,
    refetchInterval: 30000, // Background refresh every 30s
  });
};

export const useDashboardActivities = (params: {
  projectId?: string;
  category?: string;
  page?: number;
  size?: number;
} = {}) => {
  const activeWorkspaceId = useWorkspaceStore((state) => state.activeWorkspaceId);
  const { projectId, category = 'all', page = 1, size = 10 } = params;

  return useQuery({
    queryKey: ['dashboard', 'activities', activeWorkspaceId, projectId, category, page, size],
    queryFn: async () => {
      if (!activeWorkspaceId) return null;
      const qParams = new URLSearchParams({
        organization_id: activeWorkspaceId,
        category,
        page: page.toString(),
        size: size.toString()
      });
      if (projectId) qParams.append('project_id', projectId);

      const { data } = await api.get(`/dashboard/activities?${qParams.toString()}`);
      return data as PaginatedActivityResponse;
    },
    enabled: !!activeWorkspaceId,
  });
};

export const useCompetitorDashboardSummary = (projectId: string) => {
  return useQuery({
    queryKey: ['dashboard', 'competitor-summary', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/dashboard/projects/${projectId}/competitor-summary`);
      return data as DashboardSummary;
    },
    enabled: !!projectId,
  });
};

export const useDismissInsight = () => {
  const queryClient = useQueryClient();
  const activeWorkspaceId = useWorkspaceStore((state) => state.activeWorkspaceId);

  return useMutation({
    mutationFn: async ({ insightId, projectId }: { insightId: string; projectId?: string }) => {
      if (!activeWorkspaceId) return null;
      const { data } = await api.post(`/dashboard/insights/dismiss?organization_id=${activeWorkspaceId}`, {
        insight_id: insightId,
        project_id: projectId
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'overview'] });
    }
  });
};

export const useQuickAction = () => {
  const activeWorkspaceId = useWorkspaceStore((state) => state.activeWorkspaceId);

  return useMutation({
    mutationFn: async ({ actionType, projectId, payload }: { actionType: string; projectId?: string; payload?: any }) => {
      if (!activeWorkspaceId) return null;
      const { data } = await api.post(`/dashboard/quick-action?organization_id=${activeWorkspaceId}`, {
        action_type: actionType,
        project_id: projectId,
        payload
      });
      return data;
    }
  });
};
