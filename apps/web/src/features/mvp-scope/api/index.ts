import axios from 'axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { MVPScope, UpdateScopeDecisionPayload } from '../types';

export function useMVPScope(projectId: string) {
  return useQuery<MVPScope>({
    queryKey: ['mvp-scope', projectId],
    queryFn: async () => {
      try {
        const { data } = await api.get<MVPScope>(`/projects/${projectId}/mvp-scope`);
        return data;
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          return null as unknown as MVPScope;
        }
        throw new Error('Failed to fetch MVP Scope');
      }
    },
    enabled: !!projectId,
  });
}

export function useGenerateScope(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post<MVPScope>(`/projects/${projectId}/mvp-scope/generate`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mvp-scope', projectId] });
    },
  });
}

export function useUpdateFeatureDecision(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ featureId, payload }: { featureId: string; payload: UpdateScopeDecisionPayload }) => {
      const { data } = await api.patch(`/projects/${projectId}/mvp-scope/feature/${featureId}`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mvp-scope', projectId] });
    },
  });
}
