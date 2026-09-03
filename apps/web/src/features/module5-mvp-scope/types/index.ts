export interface Module5MVPScopeItem {
  id: string;
  mvp_scope_id: string;
  feature_name: string;
  category: 'BUILD_NOW' | 'BUILD_LATER' | 'AVOID';
  reasoning?: string;
  priority_score: number;
  created_at: string;
  updated_at: string;
}

export interface Module5MVPScope {
  id: string;
  project_id: string;
  summary?: string;
  items: Module5MVPScopeItem[];
  created_at: string;
  updated_at: string;
}
