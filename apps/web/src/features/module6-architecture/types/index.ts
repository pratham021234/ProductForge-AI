export interface Architecture {
  id: string;
  project_id: string;
  title: string;
  version: string;
  description: string | null;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ArchitectureCreate {
  title: string;
  version: string;
  description?: string;
}

export interface ArchitectureUpdate {
  title?: string;
  version?: string;
  description?: string;
  is_active?: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

// Tech Stack Types
export interface TechStackItem {
  technology: string;
  reason: string;
  alternatives: string[];
}

export interface TechStackRecommendation {
  summary: string;
  frontend: TechStackItem;
  backend: TechStackItem;
  database: TechStackItem;
  cache: TechStackItem;
  storage: TechStackItem;
  ai: TechStackItem;
  vector_database: TechStackItem;
  architecture_style: string;
  deployment: string;
  confidence_score: number;
}

export interface ArchitectureStack {
  id: string;
  architecture_id: string;
  project_id: string;
  industry: string;
  project_type: string;
  expected_users: string;
  budget: string;
  team_size: string;
  product_description: string | null;
  ai_requirements: string | null;
  scale_requirements: string | null;
  compliance_requirements: string | null;
  recommendation: TechStackRecommendation | null;
  confidence_score: number | null;
  created_at: string;
  updated_at: string;
}

export interface ArchitectureStackInput {
  industry: string;
  project_type: string;
  expected_users: string;
  budget: string;
  team_size: string;
  product_description?: string;
  ai_requirements?: string;
  scale_requirements?: string;
  compliance_requirements?: string;
}

// Database Schema Types

export interface ColumnDef {
  name: string;
  data_type: string;
  nullable: boolean;
  primary_key: boolean;
  unique: boolean;
  default: string | null;
  description: string;
}

export interface ForeignKeyDef {
  from_column: string;
  to_table: string;
  to_column: string;
  on_delete: string;
}

export interface IndexDef {
  name: string;
  columns: string[];
  is_unique: boolean;
  reason: string;
}

export interface TableDef {
  name: string;
  description: string;
  columns: ColumnDef[];
  foreign_keys: ForeignKeyDef[];
  indexes: IndexDef[];
}

export interface RelationshipDef {
  from_table: string;
  from_column: string;
  to_table: string;
  to_column: string;
  cardinality: string;
  on_delete: string;
}

export interface SchemaJson {
  database_engine: string;
  schema_version: string;
  tables: TableDef[];
  relationships: RelationshipDef[];
}

export interface ArchitectureSchema {
  id: string;
  architecture_id: string;
  project_id: string;
  additional_requirements: string | null;
  schema_json: SchemaJson;
  sql_ddl: string;
  created_at: string;
  updated_at: string;
}

export interface ArchitectureSchemaInput {
  additional_requirements?: string;
}

export interface ArchitectureSchemaUpdateInput {
  schema_json: SchemaJson;
}

// ER Diagram Types

export interface ERDiagramMetadata {
  entities: number;
  relationships: number;
  generated_from_schema: boolean;
}

export interface ArchitectureERDiagram {
  id: string;
  architecture_id: string;
  project_id: string;
  mermaid_code: string;
  diagram_metadata: ERDiagramMetadata;
  created_at: string;
  updated_at: string;
}

// API Specification Types

export interface ArchitectureApiSpec {
  id: string;
  architecture_id: string;
  project_id: string;
  openapi_version: string;
  specification_json: any; // Using any for complex OpenAPI schema to avoid excessive typings for now
  created_at: string;
  updated_at: string;
}

// System Architecture Types

export interface ArchitectureSystemSpec {
  id: string;
  architecture_id: string;
  project_id: string;
  architecture_json: any; 
  mermaid_code: string;
  created_at: string;
  updated_at: string;
}

// Infrastructure Types

export interface ArchitectureInfrastructure {
  id: string;
  architecture_id: string;
  project_id: string;
  profile: 'small' | 'growth' | 'enterprise';
  fit_score: number;
  estimated_monthly_min: number;
  estimated_monthly_max: number;
  recommendation_data: { services: any[] };
  architecture_diagram: string;
  deployment_plan: { steps: any[] };
  security_recommendations: { recommendations: any[] };
  scalability_strategy: { strategy: any[] };
  disaster_recovery: any;
  user_overrides: Record<string, { service: string, reasoning: string }>;
  created_at: string;
  updated_at: string;
}

// Review Types

export interface ArchitectureReviewFinding {
  id: string;
  category: 'security' | 'scalability' | 'reliability' | 'performance' | 'infrastructure' | 'ai_safety';
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  title: string;
  description: string;
  impact: string;
  recommendation_text: string;
  effort: 'low' | 'medium' | 'high';
  status: 'open' | 'resolved' | 'ignored';
}

export interface ArchitectureReviewRecommendation {
  id: string;
  title: string;
  description: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  estimated_effort: 'low' | 'medium' | 'high';
}

export interface ArchitectureReview {
  id: string;
  architecture_id: string;
  security_score: number;
  scalability_score: number;
  reliability_score: number;
  performance_score: number;
  infrastructure_score: number;
  ai_safety_score: number;
  overall_score: number;
  confidence: 'low' | 'medium' | 'high';
  summary: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  created_at: string;
  findings: ArchitectureReviewFinding[];
  recommendations: ArchitectureReviewRecommendation[];
}

// Report Types

export interface ArchitectureReport {
  id: string;
  architecture_id: string;
  version: number;
  title: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  json_content: any;
  markdown_content: string;
  created_at: string;
}
