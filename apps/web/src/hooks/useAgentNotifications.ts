'use client';

import { useNotifications } from '@/providers/NotificationProvider';

export function useAgentNotifications() {
  const { success, error, info } = useNotifications();

  return {
    notifyValidationComplete: (score: number) =>
      success(
        'Idea Validation Complete',
        `Market Viability computed at ${score}/100 with problem severity insights.`
      ),
    notifyCompetitorComplete: (count: number) =>
      success(
        'Competitor Intelligence Complete',
        `Benchmarked ${count} direct competitors and synthesized quadrant market gaps.`
      ),
    notifyPersonaComplete: (count: number) =>
      success(
        'Customer Research Complete',
        `Formulated ${count} ICP buyer personas and journey friction vectors.`
      ),
    notifyRoadmapComplete: (quarters: number) =>
      success(
        'Strategic Roadmap Planned',
        `Structured ${quarters}-quarter delivery milestones and sprint execution timeline.`
      ),
    notifyArchitectureComplete: (score: number) =>
      success(
        'Technical Architecture Generated',
        `System topology, PostgreSQL ER schemas, and OpenAPI specs ready (${score}% readiness).`
      ),
    notifyCostComplete: (budget: string) =>
      success(
        'Financial Modeling Complete',
        `Estimated MVP budget at ${budget} with 12-month cloud OPEX forecasting.`
      ),
    notifyReportComplete: (title: string) =>
      success(
        'Executive Report Compiled',
        `Consolidated venture strategy brief "${title}" is ready to export.`
      ),
    notifyAgentFailure: (agentName: string, reason: string) =>
      error(
        `${agentName} Execution Failed`,
        reason || 'Autonomous agent encountered an unrecoverable runtime exception.'
      ),
  };
}
