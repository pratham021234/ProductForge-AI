import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Persona {
  id: string;
  research_id: string;
  persona_type: "primary" | "secondary" | "decision_maker" | null;
  name: string | null;
  role: string | null;
  description: string | null;
  age_range: string | null;
  summary: string | null;
  goals: string[] | null;
  pain_points: string[] | null;
  motivations: string[] | null;
  challenges?: string[] | null;
  preferred_tools?: string[] | null;
  experience_level?: string | null;
  company_size?: string | null;
  industry?: string | null;
  buying_triggers?: string[] | null;
  objections?: string[] | null;
  preferred_channels?: string[] | null;
  tech_familiarity?: string | null;
  is_primary: boolean;
  generated_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PersonaCreate {
  name?: string;
  role?: string;
  description?: string;
  age_range?: string;
  goals?: string[];
  pain_points?: string[];
  motivations?: string[];
  challenges?: string[];
  preferred_tools?: string[];
  experience_level?: string;
  company_size?: string;
  industry?: string;
  buying_triggers?: string[];
  objections?: string[];
  preferred_channels?: string[];
  tech_familiarity?: string;
  is_primary?: boolean;
  persona_type?: string;
  summary?: string;
}

export interface PersonaUpdate {
  name?: string;
  role?: string;
  description?: string;
  age_range?: string;
  goals?: string[];
  pain_points?: string[];
  motivations?: string[];
  challenges?: string[];
  preferred_tools?: string[];
  experience_level?: string;
  company_size?: string;
  industry?: string;
  buying_triggers?: string[];
  objections?: string[];
  preferred_channels?: string[];
  tech_familiarity?: string;
  is_primary?: boolean;
  persona_type?: string;
  summary?: string;
}

export interface PersonaGenerateResponse {
  personas: Persona[];
  generated_count: number;
}

export interface PersonaComparisonRadarPoint {
  dimension: string;
  scores: Record<string, number>;
}

export interface PersonaComparisonCategory {
  category_name: string;
  attributes: Record<string, Record<string, any>>;
}

export interface PersonaComparisonInsight {
  overlap_summary: string[];
  differences_summary: string[];
  recommended_strategy: string;
  mvp_focus_area: string;
}

export interface PersonaComparisonResponse {
  project_id: string;
  personas: Persona[];
  radar_data: PersonaComparisonRadarPoint[];
  categories: PersonaComparisonCategory[];
  insights: PersonaComparisonInsight;
}

export interface JTBD {
  id: string;
  research_id: string;
  job_type: string;
  statement: string;
  context: string | null;
  desired_outcome: string | null;
  importance: number;
  created_at: string;
  updated_at: string;
}

export interface UserJourney {
  id: string;
  research_id: string;
  stage: string;
  stage_order: number;
  customer_goal: string | null;
  customer_actions: string[] | null;
  pain_points: string[] | null;
  opportunities: string[] | null;
  created_at: string;
  updated_at: string;
}

export interface CustomerResearch {
  id: string;
  project_id: string;
  status: string;
  summary: string | null;
  target_customer: string | null;
  personas: Persona[];
  jtbd: JTBD[];
  user_journeys: UserJourney[];
  created_at: string;
  updated_at: string;
}

export interface JTBDCreate {
  job_type: string;
  statement: string;
  context?: string;
  desired_outcome?: string;
  importance?: number;
}

export interface UserJourneyCreate {
  stage: string;
  stage_order: number;
  customer_goal?: string;
  customer_actions?: string[];
  pain_points?: string[];
  opportunities?: string[];
}

// ---------------------------------------------------------------------------
// Hooks
// ---------------------------------------------------------------------------

export const useCustomerResearch = (projectId: string) => {
  return useQuery<CustomerResearch | null>({
    queryKey: ["customer-research", projectId],
    queryFn: async () => {
      try {
        const { data } = await api.get(`/projects/${projectId}/customer-research`);
        return data as CustomerResearch;
      } catch (err: any) {
        if (err.response?.status === 404) {
          return null;
        }
        throw err;
      }
    },
    retry: false,
    enabled: !!projectId,
    staleTime: 1000 * 60 * 3,
  });
};

export const useInitializeCustomerResearch = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/projects/${projectId}/customer-research`);
      return data as CustomerResearch;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer-research", projectId] });
    },
  });
};

export const useAddPersona = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: PersonaCreate) => {
      const { data } = await api.post(`/projects/${projectId}/customer-research/personas`, payload);
      return data as Persona;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer-research", projectId] });
      queryClient.invalidateQueries({ queryKey: ["ai-personas", projectId] });
      queryClient.invalidateQueries({ queryKey: ["persona-comparison", projectId] });
    },
  });
};

export const useUpdatePersona = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ personaId, payload }: { personaId: string; payload: PersonaUpdate }) => {
      const { data } = await api.put(
        `/projects/${projectId}/customer-research/personas/${personaId}`,
        payload
      );
      return data as Persona;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer-research", projectId] });
      queryClient.invalidateQueries({ queryKey: ["ai-personas", projectId] });
      queryClient.invalidateQueries({ queryKey: ["persona-comparison", projectId] });
    },
  });
};

export const useDuplicatePersona = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (personaId: string) => {
      const { data } = await api.post(
        `/projects/${projectId}/customer-research/personas/${personaId}/duplicate`
      );
      return data as Persona;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer-research", projectId] });
      queryClient.invalidateQueries({ queryKey: ["ai-personas", projectId] });
      queryClient.invalidateQueries({ queryKey: ["persona-comparison", projectId] });
    },
  });
};

export const useDeletePersona = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (personaId: string) => {
      await api.delete(`/projects/${projectId}/customer-research/personas/${personaId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer-research", projectId] });
      queryClient.invalidateQueries({ queryKey: ["ai-personas", projectId] });
      queryClient.invalidateQueries({ queryKey: ["persona-comparison", projectId] });
    },
  });
};

export const usePersonaComparison = (projectId: string, personaIds?: string[]) => {
  return useQuery<PersonaComparisonResponse>({
    queryKey: ["persona-comparison", projectId, personaIds],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/customer-research/compare`, {
        params: personaIds && personaIds.length > 0 ? { persona_ids: personaIds } : {},
      });
      return data as PersonaComparisonResponse;
    },
    enabled: !!projectId,
  });
};

export const useAIPersonas = (projectId: string) => {
  return useQuery<PersonaGenerateResponse>({
    queryKey: ["ai-personas", projectId],
    queryFn: async () => {
      try {
        const { data } = await api.get(`/projects/${projectId}/customer-research/personas`);
        return data as PersonaGenerateResponse;
      } catch (err: any) {
        if (err.response?.status === 404) {
          return { personas: [], generated_count: 0 };
        }
        throw err;
      }
    },
    retry: false,
    enabled: !!projectId,
  });
};

export const useGeneratePersonas = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(
        `/projects/${projectId}/customer-research/personas/generate`
      );
      return data as PersonaGenerateResponse;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["ai-personas", projectId], data);
      queryClient.invalidateQueries({ queryKey: ["customer-research", projectId] });
      queryClient.invalidateQueries({ queryKey: ["persona-comparison", projectId] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
};

export const useAddJTBD = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: JTBDCreate) => {
      const { data } = await api.post(`/projects/${projectId}/customer-research/jtbd`, payload);
      return data as JTBD;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer-research", projectId] });
    },
  });
};

export const useDeleteJTBD = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (jtbdId: string) => {
      await api.delete(`/projects/${projectId}/customer-research/jtbd/${jtbdId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer-research", projectId] });
    },
  });
};

export const useAddUserJourney = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UserJourneyCreate) => {
      const { data } = await api.post(
        `/projects/${projectId}/customer-research/journeys`,
        payload
      );
      return data as UserJourney;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer-research", projectId] });
    },
  });
};

export const useDeleteUserJourney = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (journeyId: string) => {
      await api.delete(`/projects/${projectId}/customer-research/journeys/${journeyId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer-research", projectId] });
    },
  });
};
