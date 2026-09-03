import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

export interface CustomerICP {
  id: string;
  project_id: string;
  version: number;
  industry: string | null;
  customer_segment: string | null;
  company_size: string | null;
  revenue_range: string | null;
  geography: string | null;
  buyer_type: string[] | null;
  monthly_budget: string | null;
  technology_maturity: string | null;
  digital_adoption_score: number | null;
  pain_points: string[] | null;
  goals: string[] | null;
  buying_triggers: string[] | null;
  objections: string[] | null;
  positioning: string | null;
  executive_summary: string | null;
  created_at: string;
  updated_at: string;
}

export interface CustomerICPHistory {
  id: string;
  version: number;
  created_at: string;
}

export function useICP(projectId: string) {
  return useQuery({
    queryKey: ["icp", projectId, "latest"],
    queryFn: async () => {
      try {
        const { data } = await api.get<CustomerICP>(`/projects/${projectId}/customer-research/icp`);
        return data;
      } catch (error: any) {
        if (error.response?.status === 404) return null;
        throw error;
      }
    },
  });
}

export function useICPHistory(projectId: string) {
  return useQuery({
    queryKey: ["icp", projectId, "history"],
    queryFn: async () => {
      const { data } = await api.get<CustomerICPHistory[]>(`/projects/${projectId}/customer-research/icp/history`);
      return data;
    },
  });
}

export function useICPByVersion(projectId: string, version: number) {
  return useQuery({
    queryKey: ["icp", projectId, version],
    queryFn: async () => {
      const { data } = await api.get<CustomerICP>(`/projects/${projectId}/customer-research/icp/${version}`);
      return data;
    },
    enabled: !!version,
  });
}

export function useGenerateICP(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post<CustomerICP>(`/projects/${projectId}/customer-research/icp/generate`);
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["icp", projectId, "latest"], data);
      queryClient.invalidateQueries({ queryKey: ["icp", projectId, "history"] });
    },
  });
}

export function useUpdateICP(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<CustomerICP>) => {
      const { data } = await api.put<CustomerICP>(`/projects/${projectId}/customer-research/icp`, payload);
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["icp", projectId, "latest"], data);
    },
  });
}
