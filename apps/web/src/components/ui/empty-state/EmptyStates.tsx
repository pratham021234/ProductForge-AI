'use client';

import React from 'react';
import {
  FolderPlus,
  FileText,
  Users,
  Search,
  Map,
  Server,
  Plus,
  Sparkles,
} from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = FolderPlus,
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
}) => {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-12 text-center space-y-4 max-w-lg mx-auto shadow-2xs">
      <div className="w-14 h-14 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mx-auto border border-indigo-100 dark:border-indigo-800/80 shadow-2xs">
        <Icon className="w-7 h-7" />
      </div>

      <div className="space-y-1">
        <h3 className="text-base font-black text-slate-900 dark:text-slate-100">{title}</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
          {description}
        </p>
      </div>

      {(actionLabel || secondaryActionLabel) && (
        <div className="flex items-center justify-center gap-2.5 pt-2">
          {secondaryActionLabel && onSecondaryAction && (
            <button
              onClick={onSecondaryAction}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold transition-colors"
            >
              {secondaryActionLabel}
            </button>
          )}

          {actionLabel && onAction && (
            <button
              onClick={onAction}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 dark:bg-indigo-500 text-white text-xs font-bold hover:bg-indigo-500 shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              {actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export const NoProjectsEmpty: React.FC<{ onAction?: () => void }> = ({ onAction }) => (
  <EmptyState
    icon={FolderPlus}
    title="No Active Projects Found"
    description="Create a new venture workspace to start generating idea validation, competitor research, and architecture blueprints."
    actionLabel="Create Project"
    onAction={onAction}
  />
);

export const NoReportsEmpty: React.FC<{ onAction?: () => void }> = ({ onAction }) => (
  <EmptyState
    icon={FileText}
    title="No Intelligence Reports Synthesized"
    description="Aggregate all validation, customer persona, roadmap, and architecture outputs into an executive memo."
    actionLabel="Generate Report"
    onAction={onAction}
  />
);

export const NoCompetitorsEmpty: React.FC<{ onAction?: () => void }> = ({ onAction }) => (
  <EmptyState
    icon={Search}
    title="No Competitors Identified Yet"
    description="Run the autonomous competitor research agent to benchmark direct rivals and locate market gaps."
    actionLabel="Analyze Competitors"
    onAction={onAction}
  />
);

export const NoPersonasEmpty: React.FC<{ onAction?: () => void }> = ({ onAction }) => (
  <EmptyState
    icon={Users}
    title="No ICP Personas Formulated"
    description="Synthesize target customer segments, buying triggers, pain friction points, and customer journeys."
    actionLabel="Generate Personas"
    onAction={onAction}
  />
);

export const NoRoadmapEmpty: React.FC<{ onAction?: () => void }> = ({ onAction }) => (
  <EmptyState
    icon={Map}
    title="No Roadmap Milestones Planned"
    description="Build multi-quarter sprint schedules, Gantt dependency timelines, and release planning centers."
    actionLabel="Create Roadmap"
    onAction={onAction}
  />
);

export const NoArchitectureEmpty: React.FC<{ onAction?: () => void }> = ({ onAction }) => (
  <EmptyState
    icon={Server}
    title="No Technical Architecture Generated"
    description="Generate microservice topologies, PostgreSQL ER diagrams, OpenAPI specifications, and AWS infrastructure profiles."
    actionLabel="Generate Architecture"
    onAction={onAction}
  />
);
