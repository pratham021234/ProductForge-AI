export interface PRDSection {
  id: string;
  prd_id: string;
  section_name: string;
  section_order: number;
  content: Record<string, string[]>;
}

export interface PRDExport {
  id: string;
  prd_id: string;
  export_type: 'pdf' | 'docx' | 'markdown';
  file_path: string;
  generated_at: string;
}

export interface PRDDocument {
  id: string;
  project_id: string;
  title: string;
  version: string;
  generated_by: string;
  generated_at: string;
  status: string;
  markdown_content?: string;
  pdf_url?: string;
  docx_url?: string;
  created_at: string;
  updated_at: string;
  
  sections: PRDSection[];
  exports: PRDExport[];
}
