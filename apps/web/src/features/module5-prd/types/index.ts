export interface Module5PRDUserStory {
  id: string;
  prd_id: string;
  title: string;
  description: string;
  priority: string;
}

export interface Module5PRDAcceptanceCriteria {
  id: string;
  prd_id: string;
  criterion: string;
}

export interface Module5PRDVersion {
  id: string;
  version_number: number;
  change_summary?: string;
  created_at: string;
}

export interface Module5FeaturePRD {
  id: string;
  project_id: string;
  feature_id?: string;
  title: string;
  feature_name: string;
  
  purpose?: string;
  problem_statement?: string;
  business_value?: string;
  
  functional_requirements: string[];
  non_functional_requirements: string[];
  success_metrics: string[];
  dependencies: string[];
  risks: string[];
  future_enhancements: string[];

  generated_by_ai: boolean;
  generation_version: number;

  user_stories: Module5PRDUserStory[];
  acceptance_criteria: Module5PRDAcceptanceCriteria[];
  versions: Module5PRDVersion[];

  created_at: string;
  updated_at: string;
}

export interface GeneratePRDRequestPayload {
  feature_name: string;
  feature_id?: string;
}
