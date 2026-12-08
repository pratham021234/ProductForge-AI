import axios from 'axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import {
  MVPPlan,
  CreateMVPPlanPayload,
  UpdateMVPPlanPayload,
  FeatureGroup,
  CreateFeatureGroupPayload,
  UpdateFeatureGroupPayload,
  Feature,
  CreateFeaturePayload,
  UpdateFeaturePayload,
} from '../types';

export function useMVPPlanByProject(projectId: string) {
  return useQuery<MVPPlan>({
    queryKey: ['mvp-plan', 'project', projectId],
    queryFn: async () => {
      try {
        const { data } = await api.get<MVPPlan>(`/mvp/project/${projectId}`);
        return data;
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          return null as unknown as MVPPlan;
        }
        throw new Error('Failed to fetch MVP Plan');
      }
    },
    enabled: !!projectId,
  });
}

export function useCreateMVPPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateMVPPlanPayload) => {
      const { data } = await api.post<MVPPlan>('/mvp', payload);
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['mvp-plan', 'project', variables.project_id] });
    },
  });
}

export function useUpdateMVPPlan(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateMVPPlanPayload }) => {
      const { data } = await api.put<MVPPlan>(`/mvp/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mvp-plan', 'project', projectId] });
    },
  });
}

export function useCreateFeatureGroup(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ mvpPlanId, payload }: { mvpPlanId: string; payload: CreateFeatureGroupPayload }) => {
      const { data } = await api.post<FeatureGroup>(`/mvp/${mvpPlanId}/groups`, payload);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mvp-plan', 'project', projectId] }),
  });
}

export function useUpdateFeatureGroup(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateFeatureGroupPayload }) => {
      const { data } = await api.put<FeatureGroup>(`/groups/${id}`, payload);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mvp-plan', 'project', projectId] }),
  });
}

export function useDeleteFeatureGroup(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete(`/groups/${id}`);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mvp-plan', 'project', projectId] }),
  });
}

export function useCreateFeature(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ groupId, payload }: { groupId: string; payload: CreateFeaturePayload }) => {
      const { data } = await api.post<Feature>(`/groups/${groupId}/features`, payload);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mvp-plan', 'project', projectId] }),
  });
}

export function useUpdateFeature(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateFeaturePayload }) => {
      const { data } = await api.put<Feature>(`/features/${id}`, payload);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mvp-plan', 'project', projectId] }),
  });
}

export function useDeleteFeature(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete(`/features/${id}`);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mvp-plan', 'project', projectId] }),
  });
}
