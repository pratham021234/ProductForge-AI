import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useWorkspaceStore } from '../stores/workspace';

export const useOrganizations = () => {
  const setOrganizations = useWorkspaceStore((state) => state.setOrganizations);
  
  return useQuery({
    queryKey: ['organizations'],
    queryFn: async () => {
      const { data } = await api.get('/organizations');
      setOrganizations(data);
      return data;
    },
  });
};

export const useCreateOrganization = () => {
  const queryClient = useQueryClient();
  const setActiveWorkspace = useWorkspaceStore((state) => state.setActiveWorkspace);

  return useMutation({
    mutationFn: async (orgData: { name: string; description?: string }) => {
      const { data } = await api.post('/organizations', orgData);
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
      setActiveWorkspace(data.id);
    },
  });
};
