'use client';

import React from 'react';
import { 
  BarChart2, Users, Compass, 
  Lightbulb, Layers, Zap, 
  Cpu, DollarSign, Activity,
  CheckCircle2
} from 'lucide-react';

interface ReportSidebarProps {
  report: any;
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

export default function ReportSidebar({ report, activeSection, onNavigate }: ReportSidebarProps) {
  const completionPercentage = report?.completion_percentage || 0;
  const modulesAvailable = report?.metadata?.modules_available || 0;
  
  const navItems = [
    { id: 'overview', label: 'Overview', icon: Compass, requiredModule: null },
    { id: 'validation', label: 'Idea Validation', icon: Lightbulb, requiredModule: 'idea_validation' },
    { id: 'competitors', label: 'Competitors', icon: BarChart2, requiredModule: 'competitor_intelligence' },
    { id: 'customers', label: 'Customers', icon: Users, requiredModule: 'customer_research' },
    { id: 'mvp', label: 'MVP Strategy', icon: Zap, requiredModule: 'mvp_strategy' },
    { id: 'roadmap', label: 'Roadmap', icon: Layers, requiredModule: 'roadmap' },
    { id: 'architecture', label: 'Architecture', icon: Cpu, requiredModule: 'technical_architecture' },
    { id: 'costs', label: 'Costs & Resources', icon: DollarSign, requiredModule: 'cost_estimation' },
    { id: 'prediction', label: 'Success Prediction', icon: Activity, requiredModule: 'startup_prediction' },
  ];

  const hasModule = (moduleKey: string | null) => {
    if (!moduleKey) return true; // overview is always available
    return report?.sections?.[moduleKey]?.status === 'available';
  };

  return (
    <div className="bg-white border rounded-xl shadow-sm overflow-hidden flex flex-col h-full">
      <div className="p-5 border-b bg-gray-50/50">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Report Completion</h3>
        <div className="flex justify-between items-end mb-2">
          <span className="text-sm font-medium text-gray-900">{modulesAvailable} / 8 sections</span>
          <span className="text-xl font-bold text-indigo-600">{completionPercentage}%</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-indigo-600 transition-all duration-1000 ease-out"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          const isAvailable = hasModule(item.requiredModule);
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`
                w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                ${isActive 
                  ? 'bg-indigo-50 text-indigo-700' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }
              `}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-gray-400'}`} />
                <span>{item.label}</span>
              </div>
              {isAvailable && item.id !== 'overview' && (
                <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
