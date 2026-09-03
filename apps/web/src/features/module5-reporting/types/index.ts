export interface ReportExport {
  id: string;
  report_id: string;
  export_type: 'PDF' | 'MD' | 'JSON';
  file_path: string | null;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  created_at: string;
  updated_at: string;
}

export interface Module5Report {
  id: string;
  project_id: string;
  title: string;
  report_type: string;
  compiled_markdown: string;
  exports: ReportExport[];
  created_at: string;
  updated_at: string;
}
