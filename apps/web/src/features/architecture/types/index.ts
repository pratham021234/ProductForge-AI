export interface TechStackItem {
  name: string;
  category: string;
  description: string;
  version?: string;
}

export interface TechStackMap {
  frontend: TechStackItem;
  backend: TechStackItem;
  database: TechStackItem;
  cache: TechStackItem;
  vectordb: TechStackItem;
  ai_engine: TechStackItem;
  [key: string]: TechStackItem;
}

export interface SchemaColumn {
  name: string;
  type: string;
  constraints: string[];
  nullable: boolean;
  description?: string;
}

export interface DatabaseTable {
  table_name: string;
  description: string;
  row_count?: number;
  columns: SchemaColumn[];
  relationships: string[];
}

export interface ApiEndpoint {
  id: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  category: string;
  summary: string;
  description: string;
  auth_required: boolean;
  request_body?: Record<string, any> | null;
  response_schema: Record<string, any>;
  headers: string[];
}

export interface InfraComponent {
  name: string;
  service: string;
  cost: string;
}

export interface InfraProfile {
  id: string;
  name: string;
  monthly_cost: string;
  scalability: string;
  availability: string;
  security: string;
  components: InfraComponent[];
}

export interface ArchitectureInsight {
  id: string;
  title: string;
  category: string;
  description: string;
}

export interface ArchitectureVersion {
  version: string;
  name: string;
  date: string;
  status: 'Current' | 'Planned' | 'Archived';
  cost_diff: string;
  highlights: string;
}

export interface ArchitectureData {
  architecture_score: number;
  project_name: string;
  version: string;
  summary: string;
  generated_date: string;
  last_updated: string;
  tech_stack: TechStackMap;
  er_diagram: string;
  system_architecture: string;
  database_tables: DatabaseTable[];
  api_endpoints: ApiEndpoint[];
  infrastructure: {
    profiles: InfraProfile[];
  };
  insights: ArchitectureInsight[];
  versions: ArchitectureVersion[];
}
