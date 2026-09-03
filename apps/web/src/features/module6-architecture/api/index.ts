import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import { api } from '@/lib/api-client';
import { Architecture, ArchitectureCreate, ArchitectureUpdate, ApiResponse, ArchitectureStack, ArchitectureStackInput, ArchitectureSchema, ArchitectureSchemaInput, ArchitectureSchemaUpdateInput, ArchitectureERDiagram, ArchitectureApiSpec, ArchitectureSystemSpec, ArchitectureInfrastructure, ArchitectureReview, ArchitectureReport } from '../types';

const BASE_URL = (projectId: string) => `/projects/${projectId}/module6-architectures`;

// List Architectures
export function useArchitectures(projectId: string) {
  return useSWR<ApiResponse<Architecture[]>>(
    projectId ? BASE_URL(projectId) : null,
    (url: string) => api.get(url).then(res => res.data)
  );
}

// Get Single Architecture
export function useArchitecture(projectId: string, architectureId: string | null) {
  return useSWR<ApiResponse<Architecture>>(
    projectId && architectureId ? `${BASE_URL(projectId)}/${architectureId}` : null,
    (url: string) => api.get(url).then(res => res.data)
  );
}

// Create Architecture
export function useCreateArchitecture(projectId: string) {
  return useSWRMutation(
    BASE_URL(projectId),
    (url: string, { arg }: { arg: ArchitectureCreate }) => 
      api.post(url, arg).then(res => res.data as ApiResponse<Architecture>)
  );
}

// Update Architecture
export function useUpdateArchitecture(projectId: string, architectureId: string) {
  return useSWRMutation(
    `${BASE_URL(projectId)}/${architectureId}`,
    (url: string, { arg }: { arg: ArchitectureUpdate }) => 
      api.put(url, arg).then(res => res.data as ApiResponse<Architecture>)
  );
}

// Delete Architecture
export function useDeleteArchitecture(projectId: string) {
  return useSWRMutation(
    BASE_URL(projectId),
    (url: string, { arg }: { arg: string }) => 
      api.delete(`${url}/${arg}`).then(res => res.data)
  );
}

// Get Tech Stack
export function useArchitectureStack(projectId: string, architectureId: string | null) {
  return useSWR<ApiResponse<ArchitectureStack>>(
    projectId && architectureId ? `${BASE_URL(projectId)}/${architectureId}/stack` : null,
    (url: string) => api.get(url).then(res => res.data),
    { shouldRetryOnError: false } // Don't retry on 404 (no stack generated yet)
  );
}

// Generate Tech Stack
export function useGenerateArchitectureStack(projectId: string, architectureId: string) {
  return useSWRMutation(
    `${BASE_URL(projectId)}/${architectureId}/stack/generate`,
    (url: string, { arg }: { arg: ArchitectureStackInput }) => 
      api.post(url, arg).then(res => res.data as ApiResponse<ArchitectureStack>)
  );
}

// Get DB Schema
export function useArchitectureSchema(projectId: string, architectureId: string | null) {
  return useSWR<ApiResponse<ArchitectureSchema>>(
    projectId && architectureId ? `${BASE_URL(projectId)}/${architectureId}/schema` : null,
    (url: string) => api.get(url).then(res => res.data),
    { shouldRetryOnError: false } // Don't retry on 404 (no schema generated yet)
  );
}

// Generate DB Schema
export function useGenerateArchitectureSchema(projectId: string, architectureId: string) {
  return useSWRMutation(
    `${BASE_URL(projectId)}/${architectureId}/schema/generate`,
    (url: string, { arg }: { arg: ArchitectureSchemaInput }) => 
      api.post(url, arg).then(res => res.data as ApiResponse<ArchitectureSchema>)
  );
}

// Update DB Schema
export function useUpdateArchitectureSchema(projectId: string, architectureId: string) {
  return useSWRMutation(
    `${BASE_URL(projectId)}/${architectureId}/schema`,
    (url: string, { arg }: { arg: ArchitectureSchemaUpdateInput }) => 
      api.put(url, arg).then(res => res.data as ApiResponse<ArchitectureSchema>)
  );
}

// Get ER Diagram
export function useArchitectureERDiagram(projectId: string, architectureId: string | null) {
  return useSWR<ApiResponse<ArchitectureERDiagram>>(
    projectId && architectureId ? `${BASE_URL(projectId)}/${architectureId}/er-diagram` : null,
    (url: string) => api.get(url).then(res => res.data),
    { shouldRetryOnError: false } // Don't retry on 404
  );
}

// Generate ER Diagram
export function useGenerateArchitectureERDiagram(projectId: string, architectureId: string) {
  return useSWRMutation(
    `${BASE_URL(projectId)}/${architectureId}/er-diagram/generate`,
    (url: string) => 
      api.post(url).then(res => res.data as ApiResponse<ArchitectureERDiagram>)
  );
}

// Get API Spec
export function useArchitectureApiSpec(projectId: string, architectureId: string | null) {
  return useSWR<ApiResponse<ArchitectureApiSpec>>(
    projectId && architectureId ? `${BASE_URL(projectId)}/${architectureId}/api-spec` : null,
    (url: string) => api.get(url).then(res => res.data),
    { shouldRetryOnError: false } // Don't retry on 404
  );
}

// Generate API Spec
export function useGenerateArchitectureApiSpec(projectId: string, architectureId: string) {
  return useSWRMutation(
    `${BASE_URL(projectId)}/${architectureId}/api-spec/generate`,
    (url: string) => 
      api.post(url).then(res => res.data as ApiResponse<ArchitectureApiSpec>)
  );
}

// Get System Spec
export function useArchitectureSystemSpec(projectId: string, architectureId: string | null) {
  return useSWR<ApiResponse<ArchitectureSystemSpec>>(
    projectId && architectureId ? `${BASE_URL(projectId)}/${architectureId}/system-spec` : null,
    (url: string) => api.get(url).then(res => res.data),
    { shouldRetryOnError: false } // Don't retry on 404
  );
}

// Generate System Spec
export function useGenerateArchitectureSystemSpec(projectId: string, architectureId: string) {
  return useSWRMutation(
    `${BASE_URL(projectId)}/${architectureId}/system-spec/generate`,
    (url: string) => 
      api.post(url).then(res => res.data as ApiResponse<ArchitectureSystemSpec>)
  );
}

// Get Infrastructure Recommendations
export function useArchitectureInfrastructure(projectId: string, architectureId: string | null) {
  return useSWR<ApiResponse<ArchitectureInfrastructure[]>>(
    projectId && architectureId ? `${BASE_URL(projectId)}/${architectureId}/infrastructure` : null,
    (url: string) => api.get(url).then(res => res.data),
    { shouldRetryOnError: false } // Don't retry on 404
  );
}

// Generate Infrastructure Recommendations
export function useGenerateArchitectureInfrastructure(projectId: string, architectureId: string) {
  return useSWRMutation(
    `${BASE_URL(projectId)}/${architectureId}/infrastructure/generate`,
    (url: string) => 
      api.post(url).then(res => res.data as ApiResponse<ArchitectureInfrastructure[]>)
  );
}

// Override Infrastructure Service
export function useOverrideArchitectureInfrastructure(projectId: string, architectureId: string, profile: string) {
  return useSWRMutation(
    `${BASE_URL(projectId)}/${architectureId}/infrastructure/${profile}/override`,
    (url: string, { arg }: { arg: { category: string, service: string, reasoning?: string } }) => 
      api.patch(url, arg).then(res => res.data as ApiResponse<ArchitectureInfrastructure>)
  );
}

// Get Architecture Reviews
export function useArchitectureReviews(projectId: string, architectureId: string | null) {
  return useSWR<ApiResponse<ArchitectureReview[]>>(
    projectId && architectureId ? `${BASE_URL(projectId)}/${architectureId}/reviews` : null,
    (url: string) => api.get(url).then(res => res.data)
  );
}

// Generate Architecture Review
export function useGenerateArchitectureReview(projectId: string, architectureId: string) {
  return useSWRMutation(
    `${BASE_URL(projectId)}/${architectureId}/reviews/generate`,
    (url: string) => 
      api.post(url).then(res => res.data as ApiResponse<ArchitectureReview>)
  );
}

// Get Architecture Reports
export function useArchitectureReports(projectId: string, architectureId: string | null) {
  return useSWR<ApiResponse<ArchitectureReport[]>>(
    projectId && architectureId ? `${BASE_URL(projectId)}/${architectureId}/reports` : null,
    (url: string) => api.get(url).then(res => res.data)
  );
}

// Generate Architecture Report
export function useGenerateArchitectureReport(projectId: string, architectureId: string) {
  return useSWRMutation(
    `${BASE_URL(projectId)}/${architectureId}/reports/generate`,
    (url: string) => 
      api.post(url).then(res => res.data as ApiResponse<ArchitectureReport>)
  );
}
