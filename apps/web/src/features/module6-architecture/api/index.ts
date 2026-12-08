import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import {
  Architecture,
  ArchitectureCreate,
  ArchitectureUpdate,
  ApiResponse,
  ArchitectureStack,
  ArchitectureStackInput,
  ArchitectureSchema,
  ArchitectureSchemaInput,
  ArchitectureSchemaUpdateInput,
  ArchitectureERDiagram,
  ArchitectureApiSpec,
  ArchitectureSystemSpec,
  ArchitectureInfrastructure,
  ArchitectureReview,
  ArchitectureReport,
} from '../types';

const BASE_URL = (projectId: string) => `/projects/${projectId}/module6-architectures`;

function withSwrQueryCompat<T>(query: T & { refetch: () => Promise<unknown> }) {
  return { ...query, mutate: query.refetch };
}

function withSwrMutationCompat<TData, TVariables>(
  mutation: {
    mutateAsync: (variables: TVariables) => Promise<TData>;
    isPending: boolean;
  } & Record<string, any>
) {
  return {
    ...mutation,
    trigger: mutation.mutateAsync,
    isMutating: mutation.isPending,
  };
}

export function useArchitectures(projectId: string) {
  const query = useQuery<ApiResponse<Architecture[]>>({
    queryKey: ['module6-architectures', projectId],
    queryFn: async () => (await api.get(BASE_URL(projectId))).data,
    enabled: !!projectId,
  });
  return withSwrQueryCompat(query);
}

export function useArchitecture(projectId: string, architectureId: string | null) {
  const query = useQuery<ApiResponse<Architecture>>({
    queryKey: ['module6-architecture', projectId, architectureId],
    queryFn: async () => (await api.get(`${BASE_URL(projectId)}/${architectureId}`)).data,
    enabled: !!(projectId && architectureId),
  });
  return withSwrQueryCompat(query);
}

export function useCreateArchitecture(projectId: string) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (arg: ArchitectureCreate) =>
      (await api.post(BASE_URL(projectId), arg)).data as ApiResponse<Architecture>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module6-architectures', projectId] });
    },
  });
  return withSwrMutationCompat(mutation);
}

export function useUpdateArchitecture(projectId: string, architectureId: string) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (arg: ArchitectureUpdate) =>
      (await api.put(`${BASE_URL(projectId)}/${architectureId}`, arg)).data as ApiResponse<Architecture>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module6-architectures', projectId] });
      queryClient.invalidateQueries({ queryKey: ['module6-architecture', projectId, architectureId] });
    },
  });
  return withSwrMutationCompat(mutation);
}

export function useDeleteArchitecture(projectId: string) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (arg: string) => (await api.delete(`${BASE_URL(projectId)}/${arg}`)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module6-architectures', projectId] });
    },
  });
  return withSwrMutationCompat(mutation);
}

export function useArchitectureStack(projectId: string, architectureId: string | null) {
  const query = useQuery<ApiResponse<ArchitectureStack>>({
    queryKey: ['module6-architecture-stack', projectId, architectureId],
    queryFn: async () => (await api.get(`${BASE_URL(projectId)}/${architectureId}/stack`)).data,
    enabled: !!(projectId && architectureId),
    retry: false,
  });
  return withSwrQueryCompat(query);
}

export function useGenerateArchitectureStack(projectId: string, architectureId: string) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (arg: ArchitectureStackInput) =>
      (await api.post(`${BASE_URL(projectId)}/${architectureId}/stack/generate`, arg)).data as ApiResponse<ArchitectureStack>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module6-architecture-stack', projectId, architectureId] });
    },
  });
  return withSwrMutationCompat(mutation);
}

export function useArchitectureSchema(projectId: string, architectureId: string | null) {
  const query = useQuery<ApiResponse<ArchitectureSchema>>({
    queryKey: ['module6-architecture-schema', projectId, architectureId],
    queryFn: async () => (await api.get(`${BASE_URL(projectId)}/${architectureId}/schema`)).data,
    enabled: !!(projectId && architectureId),
    retry: false,
  });
  return withSwrQueryCompat(query);
}

export function useGenerateArchitectureSchema(projectId: string, architectureId: string) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (arg: ArchitectureSchemaInput) =>
      (await api.post(`${BASE_URL(projectId)}/${architectureId}/schema/generate`, arg)).data as ApiResponse<ArchitectureSchema>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module6-architecture-schema', projectId, architectureId] });
    },
  });
  return withSwrMutationCompat(mutation);
}

export function useUpdateArchitectureSchema(projectId: string, architectureId: string) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (arg: ArchitectureSchemaUpdateInput) =>
      (await api.put(`${BASE_URL(projectId)}/${architectureId}/schema`, arg)).data as ApiResponse<ArchitectureSchema>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module6-architecture-schema', projectId, architectureId] });
    },
  });
  return withSwrMutationCompat(mutation);
}

export function useArchitectureERDiagram(projectId: string, architectureId: string | null) {
  const query = useQuery<ApiResponse<ArchitectureERDiagram>>({
    queryKey: ['module6-architecture-er', projectId, architectureId],
    queryFn: async () => (await api.get(`${BASE_URL(projectId)}/${architectureId}/er-diagram`)).data,
    enabled: !!(projectId && architectureId),
    retry: false,
  });
  return withSwrQueryCompat(query);
}

export function useGenerateArchitectureERDiagram(projectId: string, architectureId: string) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async () =>
      (await api.post(`${BASE_URL(projectId)}/${architectureId}/er-diagram/generate`)).data as ApiResponse<ArchitectureERDiagram>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module6-architecture-er', projectId, architectureId] });
    },
  });
  return withSwrMutationCompat(mutation);
}

export function useArchitectureApiSpec(projectId: string, architectureId: string | null) {
  const query = useQuery<ApiResponse<ArchitectureApiSpec>>({
    queryKey: ['module6-architecture-api-spec', projectId, architectureId],
    queryFn: async () => (await api.get(`${BASE_URL(projectId)}/${architectureId}/api-spec`)).data,
    enabled: !!(projectId && architectureId),
    retry: false,
  });
  return withSwrQueryCompat(query);
}

export function useGenerateArchitectureApiSpec(projectId: string, architectureId: string) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async () =>
      (await api.post(`${BASE_URL(projectId)}/${architectureId}/api-spec/generate`)).data as ApiResponse<ArchitectureApiSpec>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module6-architecture-api-spec', projectId, architectureId] });
    },
  });
  return withSwrMutationCompat(mutation);
}

export function useArchitectureSystemSpec(projectId: string, architectureId: string | null) {
  const query = useQuery<ApiResponse<ArchitectureSystemSpec>>({
    queryKey: ['module6-architecture-system-spec', projectId, architectureId],
    queryFn: async () => (await api.get(`${BASE_URL(projectId)}/${architectureId}/system-spec`)).data,
    enabled: !!(projectId && architectureId),
    retry: false,
  });
  return withSwrQueryCompat(query);
}

export function useGenerateArchitectureSystemSpec(projectId: string, architectureId: string) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async () =>
      (await api.post(`${BASE_URL(projectId)}/${architectureId}/system-spec/generate`)).data as ApiResponse<ArchitectureSystemSpec>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module6-architecture-system-spec', projectId, architectureId] });
    },
  });
  return withSwrMutationCompat(mutation);
}

export function useArchitectureInfrastructure(projectId: string, architectureId: string | null) {
  const query = useQuery<ApiResponse<ArchitectureInfrastructure[]>>({
    queryKey: ['module6-architecture-infra', projectId, architectureId],
    queryFn: async () => (await api.get(`${BASE_URL(projectId)}/${architectureId}/infrastructure`)).data,
    enabled: !!(projectId && architectureId),
    retry: false,
  });
  return withSwrQueryCompat(query);
}

export function useGenerateArchitectureInfrastructure(projectId: string, architectureId: string) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async () =>
      (await api.post(`${BASE_URL(projectId)}/${architectureId}/infrastructure/generate`)).data as ApiResponse<ArchitectureInfrastructure[]>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module6-architecture-infra', projectId, architectureId] });
    },
  });
  return withSwrMutationCompat(mutation);
}

export function useOverrideArchitectureInfrastructure(
  projectId: string,
  architectureId: string,
  profile: string
) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (arg: { category: string; service: string; reasoning?: string }) =>
      (
        await api.patch(`${BASE_URL(projectId)}/${architectureId}/infrastructure/${profile}/override`, arg)
      ).data as ApiResponse<ArchitectureInfrastructure>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module6-architecture-infra', projectId, architectureId] });
    },
  });
  return withSwrMutationCompat(mutation);
}

export function useArchitectureReviews(projectId: string, architectureId: string | null) {
  const query = useQuery<ApiResponse<ArchitectureReview[]>>({
    queryKey: ['module6-architecture-reviews', projectId, architectureId],
    queryFn: async () => (await api.get(`${BASE_URL(projectId)}/${architectureId}/reviews`)).data,
    enabled: !!(projectId && architectureId),
  });
  return withSwrQueryCompat(query);
}

export function useGenerateArchitectureReview(projectId: string, architectureId: string) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async () =>
      (await api.post(`${BASE_URL(projectId)}/${architectureId}/reviews/generate`)).data as ApiResponse<ArchitectureReview>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module6-architecture-reviews', projectId, architectureId] });
    },
  });
  return withSwrMutationCompat(mutation);
}

export function useArchitectureReports(projectId: string, architectureId: string | null) {
  const query = useQuery<ApiResponse<ArchitectureReport[]>>({
    queryKey: ['module6-architecture-reports', projectId, architectureId],
    queryFn: async () => (await api.get(`${BASE_URL(projectId)}/${architectureId}/reports`)).data,
    enabled: !!(projectId && architectureId),
  });
  return withSwrQueryCompat(query);
}

export function useGenerateArchitectureReport(projectId: string, architectureId: string) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async () =>
      (await api.post(`${BASE_URL(projectId)}/${architectureId}/reports/generate`)).data as ApiResponse<ArchitectureReport>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module6-architecture-reports', projectId, architectureId] });
    },
  });
  return withSwrMutationCompat(mutation);
}
