export interface ReportSectionData {
  status: string;
  source_module?: string;
  data?: any;
  [key: string]: any;
}

export interface ReportExecutiveAnalysis {
  id?: string;
  report_id?: string;
  decision: string;
  overall_score: number;
  executive_summary: string;
  score_breakdown?: Record<string, number>;
  opportunities?: string[];
  risks?: string[];
  strategic_recommendations?: string[];
  product_positioning?: string;
  why_product_could_win?: string[];
  why_product_could_fail?: string[];
  recommended_next_steps?: string[];
}

export interface ReportItem {
  id: string;
  project_id: string;
  name: string;
  title: string;
  description?: string;
  status: 'draft' | 'aggregating' | 'completed' | 'failed' | 'DRAFT' | 'AGGREGATING' | 'COMPLETED' | 'FAILED' | 'PARTIAL' | string;
  current_version: number;
  current_version_id?: string;
  sections?: Record<string, ReportSectionData>;
  executive_analysis?: ReportExecutiveAnalysis;
  tags?: string[];
  created_at: string;
  updated_at?: string;
  is_favorite?: boolean;
}

export interface ReportTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  target_audience: string;
  included_sections: string[];
  icon_name: string;
  badge?: string;
}

export interface ReportVersion {
  id: string;
  report_id: string;
  version_number: number;
  version_label?: string;
  status: string;
  change_summary?: string;
  created_at: string;
  sections?: Record<string, any>;
  executive_analysis?: any;
}

export interface TimelineEvent {
  id: string;
  event_type: 'created' | 'regenerated' | 'exported' | 'shared' | 'restored';
  title: string;
  user_name: string;
  timestamp: string;
  details?: string;
}

export interface ReportAnalytics {
  total_views: number;
  unique_viewers: number;
  total_exports: number;
  total_shares: number;
  views_timeline: { date: string; views: number; exports: number }[];
  section_engagement: { section: string; views: number }[];
}
