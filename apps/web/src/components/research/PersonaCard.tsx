'use client';

import React, { useState } from 'react';
import { Persona } from '@/hooks/useCustomerResearch';
import {
  User,
  MoreVertical,
  Edit,
  Copy,
  Trash2,
  GitCompare,
  Download,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Briefcase,
  Layers,
  Zap,
} from 'lucide-react';

interface PersonaCardProps {
  persona: Persona;
  isSelectedForCompare?: boolean;
  onToggleCompare?: (persona: Persona) => void;
  onEdit?: (persona: Persona) => void;
  onDuplicate?: (persona: Persona) => void;
  onDelete?: (persona: Persona) => void;
  onExport?: (persona: Persona) => void;
  className?: string;
}

export const PersonaCard: React.FC<PersonaCardProps> = ({
  persona,
  isSelectedForCompare = false,
  onToggleCompare,
  onEdit,
  onDuplicate,
  onDelete,
  onExport,
  className = '',
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const getPersonaBadge = (type?: string | null) => {
    switch (type) {
      case 'primary':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'secondary':
        return 'bg-cyan-50 text-cyan-700 border-cyan-200';
      case 'decision_maker':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getAvatarGradient = (type?: string | null) => {
    switch (type) {
      case 'primary':
        return 'from-emerald-500 to-teal-600';
      case 'secondary':
        return 'from-cyan-500 to-blue-600';
      case 'decision_maker':
        return 'from-purple-500 to-indigo-600';
      default:
        return 'from-indigo-500 to-purple-600';
    }
  };

  const initials = (persona.name || 'User Persona')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div
      className={`group relative flex flex-col justify-between rounded-2xl border bg-white/90 p-5 shadow-xs backdrop-blur-md transition-all duration-300 hover:shadow-md ${
        isSelectedForCompare
          ? 'border-indigo-500 ring-2 ring-indigo-400/50 bg-indigo-50/20'
          : 'border-slate-200/80 hover:border-slate-300'
      } ${className}`}
    >
      <div>
        {/* Header: Avatar, Name, Type Pill & Action Menu */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${getAvatarGradient(
                persona.persona_type
              )} font-bold text-white shadow-xs text-sm`}
            >
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-950 transition-colors">
                  {persona.name || 'Unnamed Persona'}
                </h3>
              </div>
              <p className="text-xs text-slate-500 font-medium">{persona.role || 'Key Stakeholder'}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getPersonaBadge(
                persona.persona_type
              )}`}
            >
              {(persona.persona_type || 'User').replace('_', ' ')}
            </span>

            {/* Dropdown Menu Toggle */}
            <div className="relative">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                title="Persona Options"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {isMenuOpen && (
                <div
                  onMouseLeave={() => setIsMenuOpen(false)}
                  className="absolute right-0 top-full mt-1 z-30 w-44 rounded-xl bg-white p-1.5 shadow-xl border border-slate-200 text-xs font-semibold text-slate-700 animate-in fade-in zoom-in-95 duration-150"
                >
                  {onEdit && (
                    <button
                      onClick={() => {
                        setIsMenuOpen(false);
                        onEdit(persona);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 hover:bg-slate-100 text-slate-700"
                    >
                      <Edit className="w-3.5 h-3.5 text-slate-400" />
                      Edit Persona
                    </button>
                  )}
                  {onDuplicate && (
                    <button
                      onClick={() => {
                        setIsMenuOpen(false);
                        onDuplicate(persona);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 hover:bg-slate-100 text-slate-700"
                    >
                      <Copy className="w-3.5 h-3.5 text-slate-400" />
                      Duplicate
                    </button>
                  )}
                  {onExport && (
                    <button
                      onClick={() => {
                        setIsMenuOpen(false);
                        onExport(persona);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 hover:bg-slate-100 text-slate-700"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-400" />
                      Export Profile
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => {
                        setIsMenuOpen(false);
                        if (confirm(`Are you sure you want to delete ${persona.name}?`)) {
                          onDelete(persona);
                        }
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 hover:bg-rose-50 text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                      Delete Persona
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Demographics Pill Strip */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
          {persona.age_range && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium">Age: {persona.age_range}</span>
          )}
          {persona.industry && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium">{persona.industry}</span>
          )}
          {persona.company_size && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium">{persona.company_size}</span>
          )}
        </div>

        {/* Summary */}
        <p className="mt-3 text-xs text-slate-600 leading-relaxed line-clamp-3">
          {persona.summary || persona.description || 'Target buyer profile and workflow driver.'}
        </p>

        {/* Top Goal & Pain Point Preview */}
        <div className="mt-4 space-y-2 text-xs">
          {persona.goals && persona.goals.length > 0 && (
            <div className="flex items-start gap-2 bg-emerald-50/50 p-2 rounded-xl border border-emerald-100/60">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
              <span className="text-[11px] text-slate-700 line-clamp-1 font-medium">
                <strong>Goal:</strong> {persona.goals[0]}
              </span>
            </div>
          )}
          {persona.pain_points && persona.pain_points.length > 0 && (
            <div className="flex items-start gap-2 bg-rose-50/50 p-2 rounded-xl border border-rose-100/60">
              <AlertCircle className="w-3.5 h-3.5 text-rose-600 mt-0.5 flex-shrink-0" />
              <span className="text-[11px] text-slate-700 line-clamp-1 font-medium">
                <strong>Pain:</strong> {persona.pain_points[0]}
              </span>
            </div>
          )}
        </div>

        {/* Expandable Section: Motivations & Preferred Tools */}
        {isExpanded && (
          <div className="mt-4 space-y-3 pt-3 border-t border-slate-100 animate-in fade-in slide-in-from-top-2 duration-200">
            {persona.motivations && persona.motivations.length > 0 && (
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">Motivations</span>
                <ul className="mt-1 space-y-1 text-xs text-slate-600">
                  {persona.motivations.map((m, idx) => (
                    <li key={idx} className="flex items-center gap-1.5">
                      <Zap className="w-3 h-3 text-indigo-500" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {persona.preferred_tools && persona.preferred_tools.length > 0 && (
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Preferred Toolstack</span>
                <div className="mt-1 flex flex-wrap gap-1">
                  {persona.preferred_tools.map((t, idx) => (
                    <span key={idx} className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Controls: Compare & Expand Toggle */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
        >
          {isExpanded ? (
            <>
              <span>Less</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              <span>Full Details</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </>
          )}
        </button>

        <div className="flex items-center gap-2">
          {onToggleCompare && (
            <button
              onClick={() => onToggleCompare(persona)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all shadow-2xs ${
                isSelectedForCompare
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" />
              <span>{isSelectedForCompare ? 'Selected' : 'Compare'}</span>
            </button>
          )}

          {onEdit && (
            <button
              onClick={() => onEdit(persona)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Edit
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
