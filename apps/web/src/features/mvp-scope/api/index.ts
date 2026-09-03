import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MVPScope, UpdateScopeDecisionPayload } from '../types';

const API_BASE = '/api/v1/projects';

export function useMVPScope(projectId: string) {
  return useQuery<MVPScope>({
    queryKey: ['mvp-scope', projectId],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/${projectId}/mvp-scope`);
      if (!res.ok) {
        if (res.status === 404) return null as any;
        throw new Error('Failed to fetch MVP Scope');
      }
      return res.json();
    },
    enabled: !!projectId,
  });
}

export function useGenerateScope(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(`${API_BASE}/${projectId}/mvp-scope/generate`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to generate MVP Scope');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mvp-scope', projectId] });
    }
  });
}

export function useUpdateFeatureDecision(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ featureId, payload }: { featureId: string, payload: UpdateScopeDecisionPayload }) => {
      const res = await fetch(`${API_BASE}/${projectId}/mvp-scope/feature/${featureId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to update feature decision');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mvp-scope', projectId] });
    }
  });
}
