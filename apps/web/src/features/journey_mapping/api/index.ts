import axios from 'axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { UserJourneyMap, JourneyGenerationResponse } from '../types';

async function fetchJourneyMap(projectId: string): Promise<UserJourneyMap> {
  try {
    const { data } = await api.get<UserJourneyMap>(`/journey/${projectId}`);
    return data;
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      return null as unknown as UserJourneyMap;
    }
    throw new Error('Failed to fetch journey map');
  }
}

async function generateJourneyMap(projectId: string): Promise<JourneyGenerationResponse> {
  const { data } = await api.post<JourneyGenerationResponse>(`/journey/generate`, {
    project_id: projectId,
  });
  return data;
}

async function regenerateJourneyMap(projectId: string): Promise<JourneyGenerationResponse> {
  const { data } = await api.post<JourneyGenerationResponse>(`/journey/${projectId}/regenerate`);
  return data;
}

export function useJourneyMap(projectId: string) {
  return useQuery({
    queryKey: ['journey', projectId],
    queryFn: () => fetchJourneyMap(projectId),
    enabled: !!projectId,
  });
}

export function useGenerateJourney() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (projectId: string) => generateJourneyMap(projectId),
    onSuccess: (data, projectId) => {
      queryClient.setQueryData(['journey', projectId], data.journey);
      queryClient.invalidateQueries({ queryKey: ['journey', projectId] });
    },
  });
}

export function useRegenerateJourney() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (projectId: string) => regenerateJourneyMap(projectId),
    onSuccess: (data, projectId) => {
      queryClient.setQueryData(['journey', projectId], data.journey);
      queryClient.invalidateQueries({ queryKey: ['journey', projectId] });
    },
  });
}
