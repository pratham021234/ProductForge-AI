import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { UserJourneyMap, JourneyGenerationResponse } from '../types';

async function fetchJourneyMap(projectId: string): Promise<UserJourneyMap> {
  const response = await fetch(`/api/v1/journey/${projectId}`, {
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) {
    if (response.status === 404) return null as any;
    throw new Error('Failed to fetch journey map');
  }
  return response.json();
}

async function generateJourneyMap(projectId: string): Promise<JourneyGenerationResponse> {
  const response = await fetch(`/api/v1/journey/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ project_id: projectId }),
  });
  if (!response.ok) throw new Error('Failed to generate journey map');
  return response.json();
}

async function regenerateJourneyMap(projectId: string): Promise<JourneyGenerationResponse> {
  const response = await fetch(`/api/v1/journey/${projectId}/regenerate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) throw new Error('Failed to regenerate journey map');
  return response.json();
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
