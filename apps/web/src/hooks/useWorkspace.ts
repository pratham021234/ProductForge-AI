'use client';

import { useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAuthStore } from '../stores/auth';
import { Organization, useWorkspaceStore } from '../stores/workspace';

export interface OrganizationMember {
  id: string;
  user_id: string;
  organization_id: string;
  role: 'owner' | 'admin' | 'member' | string;
  invited_by: string | null;
  joined_at: string;
  user?: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    is_active: boolean;
    is_verified: boolean;
  } | null;
}

const TENANT_SCOPED_QUERY_KEYS = [
  'projects',
  'project',
  'dashboard',
  'members',
  'organization',
  'idea-validation',
  'competitors',
  'feature-matrix',
  'market-gaps',
  'pricing',
  'swot',
  'positioning',
  'customer-research',
  'research-dashboard',
  'jtbd',
  'journey',
  'mvp-plan',
  'mvp-scope',
  'prd-document',
  'prioritization',
  'release-plan',
  'module5-features',
  'module5-mvp',
  'module5-mvp-scope',
  'module5-prds',
  'module5-prd',
  'module5-priorities',
  'module5-visualization',
  'module5-reports',
  'module6-architectures',
  'module6-architecture',
  'architecture',
  'roadmap',
  'costs',
  'reports',
  'workflow-telemetry',
  'knowledge-documents',
  'knowledge-conversations',
];

export const useOrganizations = () => {
  const accessToken = useAuthStore((state) => state.accessToken);
  const setOrganizations = useWorkspaceStore((state) => state.setOrganizations);

  return useQuery<Organization[]>({
    queryKey: ['organizations'],
    queryFn: async () => {
      const { data } = await api.get<Organization[]>('/organizations');
      setOrganizations(data);
      return data;
    },
    enabled: !!accessToken,
  });
};

export const useWorkspace = () => {
  const queryClient = useQueryClient();
  const orgQuery = useOrganizations();
  const activeWorkspaceId = useWorkspaceStore((state) => state.activeWorkspaceId);
  const organizations = useWorkspaceStore((state) => state.organizations);
  const hasLoadedOrganizations = useWorkspaceStore((state) => state.hasLoadedOrganizations);
  const setActiveWorkspace = useWorkspaceStore((state) => state.setActiveWorkspace);

  const list = orgQuery.data ?? organizations;
  const activeWorkspace = list.find((org) => org.id === activeWorkspaceId) || null;

  const switchWorkspace = useCallback(
    (organizationId: string) => {
      if (!organizationId || organizationId === activeWorkspaceId) return;
      setActiveWorkspace(organizationId);
      for (const key of TENANT_SCOPED_QUERY_KEYS) {
        queryClient.removeQueries({ queryKey: [key] });
      }
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
    },
    [activeWorkspaceId, queryClient, setActiveWorkspace]
  );

  return {
    ...orgQuery,
    organizations: list,
    activeWorkspace,
    activeWorkspaceId,
    hasLoadedOrganizations,
    hasNoOrganization: hasLoadedOrganizations && list.length === 0,
    switchWorkspace,
  };
};

export const useOrganization = (organizationId?: string) => {
  const accessToken = useAuthStore((state) => state.accessToken);
  return useQuery<Organization>({
    queryKey: ['organization', organizationId],
    queryFn: async () => {
      const { data } = await api.get<Organization>(`/organizations/${organizationId}`);
      return data;
    },
    enabled: !!accessToken && !!organizationId,
  });
};

export const useCreateOrganization = () => {
  const queryClient = useQueryClient();
  const setActiveWorkspace = useWorkspaceStore((state) => state.setActiveWorkspace);

  return useMutation({
    mutationFn: async (orgData: { name: string; description?: string; logo_url?: string }) => {
      const { data } = await api.post<Organization>('/organizations', orgData);
      return data;
    },
    onSuccess: (data) => {
      setActiveWorkspace(data.id);
      for (const key of TENANT_SCOPED_QUERY_KEYS) {
        queryClient.removeQueries({ queryKey: [key] });
      }
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
    },
  });
};

export const useUpdateOrganization = (organizationId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (orgData: { name?: string; description?: string; logo_url?: string }) => {
      const { data } = await api.patch<Organization>(`/organizations/${organizationId}`, orgData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization', organizationId] });
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
    },
  });
};

export const useDeleteOrganization = (organizationId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.delete<{ success: boolean }>(`/organizations/${organizationId}`);
      return data;
    },
    onSuccess: () => {
      for (const key of TENANT_SCOPED_QUERY_KEYS) {
        queryClient.removeQueries({ queryKey: [key] });
      }
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
    },
  });
};

export const useOrganizationMembers = (organizationId?: string) => {
  const accessToken = useAuthStore((state) => state.accessToken);
  return useQuery<OrganizationMember[]>({
    queryKey: ['members', organizationId],
    queryFn: async () => {
      const { data } = await api.get<OrganizationMember[]>(`/organizations/${organizationId}/members`);
      return data;
    },
    enabled: !!accessToken && !!organizationId,
  });
};

export const useInviteMember = (organizationId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { email: string; role: string }) => {
      const { data } = await api.post(`/organizations/${organizationId}/invite`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members', organizationId] });
    },
  });
};

export const useRemoveMember = (organizationId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (memberUserId: string) => {
      const { data } = await api.delete<{ success: boolean }>(
        `/organizations/${organizationId}/members/${memberUserId}`
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members', organizationId] });
    },
  });
};

export const useLeaveOrganization = (organizationId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post<{ success: boolean }>(
        `/organizations/${organizationId}/members/leave`
      );
      return data;
    },
    onSuccess: () => {
      for (const key of TENANT_SCOPED_QUERY_KEYS) {
        queryClient.removeQueries({ queryKey: [key] });
      }
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
    },
  });
};

export const useAcceptInvitation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (token: string) => {
      const { data } = await api.post<{ success: boolean }>(`/invitations/${token}/accept`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
    },
  });
};

export const useRejectInvitation = () => {
  return useMutation({
    mutationFn: async (token: string) => {
      const { data } = await api.post<{ success: boolean }>(`/invitations/${token}/reject`);
      return data;
    },
  });
};
