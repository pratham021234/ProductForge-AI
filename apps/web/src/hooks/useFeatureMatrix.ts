import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export interface CompetitorFeatureMapping {
  competitor_id: string;
  is_supported: boolean;
  status_text?: string;
}

export interface ProductFeatureMapping {
  is_supported: boolean;
  status_text?: string;
}

export interface FeatureRow {
  id: string;
  name: string;
  category: string;
  product?: ProductFeatureMapping;
  competitors: Record<string, CompetitorFeatureMapping>;
}

export interface FeatureMatrix {
  id: string;
  project_id: string;
  status: string;
  created_at: string;
  features: FeatureRow[];
}

export interface FeatureCategory {
  name: string;
  count: number;
}

export const useFeatureMatrix = (projectId: string) => {
  return useQuery({
    queryKey: ['feature-matrix', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/feature-matrix`);
      return data as FeatureMatrix;
    },
    retry: false
  });
};

export const useFeatureMatrixCategories = (projectId: string) => {
  return useQuery({
    queryKey: ['feature-matrix-categories', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/feature-matrix/categories`);
      return data as FeatureCategory[];
    }
  });
};

export const useGenerateFeatureMatrix = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/projects/${projectId}/feature-matrix/generate`);
      return data as FeatureMatrix;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feature-matrix', projectId] });
      queryClient.invalidateQueries({ queryKey: ['feature-matrix-categories', projectId] });
    }
  });
};

export const useRegenerateFeatureMatrix = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/projects/${projectId}/feature-matrix/regenerate`);
      return data as FeatureMatrix;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feature-matrix', projectId] });
      queryClient.invalidateQueries({ queryKey: ['feature-matrix-categories', projectId] });
    }
  });
};
