import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  MVPPlan, CreateMVPPlanPayload, UpdateMVPPlanPayload,
  FeatureGroup, CreateFeatureGroupPayload, UpdateFeatureGroupPayload,
  Feature, CreateFeaturePayload, UpdateFeaturePayload
} from '../types';

const API_BASE = '/api/v1';

// --- MVP Plan ---
export function useMVPPlanByProject(projectId: string) {
  return useQuery<MVPPlan>({
    queryKey: ['mvp-plan', 'project', projectId],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/mvp/project/${projectId}`);
      if (!res.ok) {
        if (res.status === 404) return null as any;
        throw new Error('Failed to fetch MVP Plan');
      }
      return res.json();
    },
    enabled: !!projectId,
  });
}

export function useCreateMVPPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateMVPPlanPayload) => {
      const res = await fetch(`${API_BASE}/mvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to create MVP Plan');
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['mvp-plan', 'project', variables.project_id] });
    }
  });
}

export function useUpdateMVPPlan(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string, payload: UpdateMVPPlanPayload }) => {
      const res = await fetch(`${API_BASE}/mvp/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to update MVP Plan');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mvp-plan', 'project', projectId] });
    }
  });
}

// --- Feature Groups ---
export function useCreateFeatureGroup(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ mvpPlanId, payload }: { mvpPlanId: string, payload: CreateFeatureGroupPayload }) => {
      const res = await fetch(`${API_BASE}/mvp/${mvpPlanId}/groups`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to create feature group');
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mvp-plan', 'project', projectId] })
  });
}

export function useUpdateFeatureGroup(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string, payload: UpdateFeatureGroupPayload }) => {
      const res = await fetch(`${API_BASE}/groups/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to update feature group');
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mvp-plan', 'project', projectId] })
  });
}

export function useDeleteFeatureGroup(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`${API_BASE}/groups/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete feature group');
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mvp-plan', 'project', projectId] })
  });
}

// --- Features ---
export function useCreateFeature(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ groupId, payload }: { groupId: string, payload: CreateFeaturePayload }) => {
      const res = await fetch(`${API_BASE}/groups/${groupId}/features`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to create feature');
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mvp-plan', 'project', projectId] })
  });
}

export function useUpdateFeature(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string, payload: UpdateFeaturePayload }) => {
      const res = await fetch(`${API_BASE}/features/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to update feature');
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mvp-plan', 'project', projectId] })
  });
}

export function useDeleteFeature(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`${API_BASE}/features/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete feature');
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mvp-plan', 'project', projectId] })
  });
}
