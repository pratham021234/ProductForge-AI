'use client';

import React, { useState } from 'react';
import { CostEstimationData } from '@/features/costs/types';
import {
  Code,
  Server,
  Sparkles,
  ShieldCheck,
  ChevronDown,
  ChevronRight,
  DollarSign,
} from 'lucide-react';

interface CostBreakdownCardsProps {
  costData: CostEstimationData;
}

export const CostBreakdownCards: React.FC<CostBreakdownCardsProps> = ({ costData }) => {
  const { categories } = costData;
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    development: true,
    infrastructure: true,
    ai_costs: true,
    operational: true,
  });

  const toggleExpand = (catKey: string) => {
    setExpandedCategories((prev) => ({ ...prev, [catKey]: !prev[catKey] }));
  };

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const categoryConfigs = [
    { key: 'development', group: categories.development, icon: Code, color: 'indigo', barColor: 'bg-indigo-600' },
    { key: 'infrastructure', group: categories.infrastructure, icon: Server, color: 'blue', barColor: 'bg-blue-600' },
    { key: 'ai_costs', group: categories.ai_costs, icon: Sparkles, color: 'emerald', barColor: 'bg-emerald-600' },
    { key: 'operational', group: categories.operational, icon: ShieldCheck, color: 'purple', barColor: 'bg-purple-600' },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Granular Financial Cost Breakdown</h3>
          <p className="text-xs text-slate-500">
            Categorized line-item contributions across development, cloud hosting, AI models, and compliance operations.
          </p>
        </div>
      </div>

      {/* 4 Expandable Category Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categoryConfigs.map(({ key, group, icon: Icon, color, barColor }) => {
          const isExpanded = expandedCategories[key];

          return (
            <div
              key={key}
              className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden transition-all flex flex-col justify-between"
            >
              {/* Category Header */}
              <div
                onClick={() => toggleExpand(key)}
                className="flex items-center justify-between p-5 bg-slate-50/70 hover:bg-slate-100/70 cursor-pointer border-b border-slate-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 shadow-2xs">
                    <Icon className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{group.title}</h4>
                    <span className="text-xs text-slate-500 font-semibold">
                      {group.percentage}% of total budget
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-base font-black text-slate-900">{formatMoney(group.total)}</span>
                  {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                </div>
              </div>

              {/* Progress Contribution Bar */}
              <div className="w-full bg-slate-100 h-1.5 overflow-hidden">
                <div
                  className={`h-full ${barColor} transition-all duration-500`}
                  style={{ width: `${group.percentage}%` }}
                />
              </div>

              {/* Itemized Line Items */}
              {isExpanded && (
                <div className="p-5 divide-y divide-slate-100 text-xs flex-1 space-y-3">
                  {group.items.map((item, idx) => (
                    <div key={idx} className="pt-3 first:pt-0 space-y-1">
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-slate-900">{item.name}</span>
                        <span className="text-emerald-700 font-black">{formatMoney(item.cost)}</span>
                      </div>
                      <p className="text-slate-500 text-[11px] leading-relaxed">{item.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
