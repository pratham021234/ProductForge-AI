'use client';

import React from 'react';
import { ReportTemplate } from '@/features/reports/types';
import {
  FileText,
  Briefcase,
  TrendingUp,
  Server,
  Rocket,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Plus,
} from 'lucide-react';

interface ReportTemplateSelectorProps {
  onSelectTemplate: (template: ReportTemplate) => void;
}

export const PREBUILT_TEMPLATES: ReportTemplate[] = [
  {
    id: 'tmpl_product_strategy',
    name: 'Product Strategy & Venture Blueprint',
    category: 'Executive Strategy',
    description: 'Comprehensive end-to-end report aggregating idea validation, competitor gap radar, customer personas, MVP prioritization, and roadmap milestones.',
    target_audience: 'Founders, Product Leaders & Investors',
    included_sections: ['Idea Validation', 'Competitor Intelligence', 'Customer Research', 'MVP Prioritization', 'Product Roadmap'],
    icon_name: 'FileText',
    badge: 'Popular',
  },
  {
    id: 'tmpl_executive_summary',
    name: 'Executive Summary Brief',
    category: 'Leadership Deck',
    description: 'Concise high-level strategic brief distilling critical venture opportunities, core existential risks, and Go/No-Go decisions.',
    target_audience: 'C-Suite, Advisory Boards & Partners',
    included_sections: ['Venture Viability', 'Risk Matrix', 'Go/No-Go Decision', 'Recommended Next Steps'],
    icon_name: 'Briefcase',
  },
  {
    id: 'tmpl_investor_report',
    name: 'Investor & Venture Memo',
    category: 'Fundraising',
    description: 'Tailored for angel investors and venture capital funds highlighting market TAM/SAM, competitor positioning defensibility, and 12-month financial projections.',
    target_audience: 'Angel Investors, VCs & Accelerators',
    included_sections: ['Market Opportunity (TAM)', 'Competitive Moats', 'Unit Economics & OPEX', 'Fundraising Ask'],
    icon_name: 'TrendingUp',
    badge: 'Investor Ready',
  },
  {
    id: 'tmpl_technical_architecture',
    name: 'Technical Architecture Specification',
    category: 'Engineering Handoff',
    description: 'Deep engineering blueprint detailing system topology, entity relationship (ER) schemas, OpenAPI endpoints, and AWS cloud infrastructure.',
    target_audience: 'CTOs, Lead Engineers & Architects',
    included_sections: ['System Topology', 'PostgreSQL ER Diagram', 'API Spec', 'Infrastructure Costing'],
    icon_name: 'Server',
  },
  {
    id: 'tmpl_growth_strategy',
    name: 'Go-to-Market & Growth Strategy',
    category: 'Marketing & Sales',
    description: 'Tactical customer acquisition plan, positioning narrative, ICP pain triggers, and sprint-based release rollout.',
    target_audience: 'Growth Leads & Product Marketers',
    included_sections: ['ICP Personas', 'Positioning Matrix', 'Acquisition Channels', 'Release Schedule'],
    icon_name: 'Rocket',
  },
];

export const ReportTemplateSelector: React.FC<ReportTemplateSelectorProps> = ({
  onSelectTemplate,
}) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Briefcase':
        return Briefcase;
      case 'TrendingUp':
        return TrendingUp;
      case 'Server':
        return Server;
      case 'Rocket':
        return Rocket;
      default:
        return FileText;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Pre-Built Report Templates</h3>
          <p className="text-xs text-slate-500">
            Generate customized reports configured for investors, executive boards, engineering teams, and marketing.
          </p>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {PREBUILT_TEMPLATES.map((tmpl) => {
          const Icon = getIcon(tmpl.icon_name);

          return (
            <div
              key={tmpl.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-5 group relative overflow-hidden"
            >
              {tmpl.badge && (
                <span className="absolute top-4 right-4 bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-indigo-200">
                  {tmpl.badge}
                </span>
              )}

              <div className="space-y-3">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-indigo-600 w-fit">
                  <Icon className="w-5 h-5" />
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                    {tmpl.category}
                  </span>
                  <h4 className="text-base font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {tmpl.name}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{tmpl.description}</p>
                </div>

                {/* Included Sections */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Scope Sections:
                  </span>
                  <ul className="space-y-1 text-xs text-slate-700">
                    {tmpl.included_sections.map((sec, idx) => (
                      <li key={idx} className="flex items-center gap-1.5 line-clamp-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span className="line-clamp-1">{sec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-medium">
                  Audience: {tmpl.target_audience.split(',')[0]}
                </span>
                <button
                  onClick={() => onSelectTemplate(tmpl)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Use Template
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
