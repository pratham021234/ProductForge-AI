import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useWorkspaceStore } from '../stores/workspace';

export const useProjects = (filters: Record<string, any> = {}) => {
  const activeWorkspaceId = useWorkspaceStore((state) => state.activeWorkspaceId);
  
  return useQuery({
    queryKey: ['projects', activeWorkspaceId, filters],
    queryFn: async () => {
      if (!activeWorkspaceId) return null;
      const params = new URLSearchParams({ organization_id: activeWorkspaceId, ...filters });
      const { data } = await api.get(`/projects?${params.toString()}`);
      return data;
    },
    enabled: !!activeWorkspaceId,
  });
};

export const useProject = (id: string) => {
  return useQuery({
    queryKey: ['project', id],
    queryFn: async () => {
      if (!id) return null;
      const { data } = await api.get(`/projects/${id}`);
      return data;
    },
    enabled: !!id,
  });
};

export const useCreateProject = () => {
  const queryClient = useQueryClient();
  const activeWorkspaceId = useWorkspaceStore((state) => state.activeWorkspaceId);

  return useMutation({
    mutationFn: async (projectData: any) => {
      const { data } = await api.post(`/projects?organization_id=${activeWorkspaceId}`, projectData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', activeWorkspaceId] });
    },
  });
};

export const useUpdateProject = (id: string) => {
  const queryClient = useQueryClient();
  const activeWorkspaceId = useWorkspaceStore((state) => state.activeWorkspaceId);

  return useMutation({
    mutationFn: async (projectData: any) => {
      const { data } = await api.put(`/projects/${id}`, projectData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      queryClient.invalidateQueries({ queryKey: ['projects', activeWorkspaceId] });
    },
  });
};

export const useProjectActions = () => {
  const queryClient = useQueryClient();
  const activeWorkspaceId = useWorkspaceStore((state) => state.activeWorkspaceId);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['projects', activeWorkspaceId] });

  const archive = useMutation({
    mutationFn: async (id: string) => await api.post(`/projects/${id}/archive`),
    onSuccess: invalidate,
  });

  const restore = useMutation({
    mutationFn: async (id: string) => await api.post(`/projects/${id}/restore`),
    onSuccess: invalidate,
  });

  const duplicate = useMutation({
    mutationFn: async (id: string) => await api.post(`/projects/${id}/duplicate`),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => await api.delete(`/projects/${id}`),
    onSuccess: invalidate,
  });

  return { archive, restore, duplicate, remove };
};
