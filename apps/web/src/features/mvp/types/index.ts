export interface Feature {
  id: string;
  mvp_plan_id: string;
  feature_group_id: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  estimated_effort?: 'xs' | 's' | 'm' | 'l' | 'xl';
  notes?: string;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface FeatureGroup {
  id: string;
  mvp_plan_id: string;
  name: string;
  description?: string;
  display_order: number;
  features: Feature[];
  created_at: string;
  updated_at: string;
}

export interface MVPPlan {
  id: string;
  organization_id: string;
  project_id: string;
  title: string;
  description?: string;
  status: 'draft' | 'active' | 'archived';
  version: number;
  feature_groups: FeatureGroup[];
  created_at: string;
  updated_at: string;
}

// Payloads
export type CreateMVPPlanPayload = { title: string; description?: string; project_id: string };
export type UpdateMVPPlanPayload = { title?: string; description?: string; status?: string; version?: number };

export type CreateFeatureGroupPayload = { name: string; description?: string; display_order?: number };
export type UpdateFeatureGroupPayload = Partial<CreateFeatureGroupPayload>;

export type CreateFeaturePayload = { 
  title: string; 
  description?: string; 
  priority?: string; 
  estimated_effort?: string; 
  notes?: string; 
  display_order?: number 
};
export type UpdateFeaturePayload = Partial<CreateFeaturePayload> & { feature_group_id?: string };
