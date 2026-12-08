import axios from 'axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Module5MVPPlan } from '../types';

export function useModule5MVP(projectId: string) {
  return useQuery<Module5MVPPlan>({
    queryKey: ['module5-mvp', projectId],
    queryFn: async () => {
      try {
        const { data } = await api.get<Module5MVPPlan>(`/projects/${projectId}/module5-mvp`);
        return data;
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          return null as unknown as Module5MVPPlan;
        }
        throw new Error('Failed to fetch Module 5 MVP Plan');
      }
    },
    enabled: !!projectId,
  });
}

export function useGenerateModule5MVP(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post<Module5MVPPlan>(`/projects/${projectId}/module5-mvp/generate`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module5-mvp', projectId] });
    },
  });
}
