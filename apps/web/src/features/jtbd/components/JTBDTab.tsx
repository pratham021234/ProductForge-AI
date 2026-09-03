import React from 'react';
import { useJTBDReport, useGenerateJTBD } from '../api';
import { JobList, PainPointList, OutcomeList, OpportunityPanel, RecommendationPanel } from './JTBDLists';
import { JTBDReport } from '../types';

interface JTBDTabProps {
  projectId: string;
}

export function JTBDTab({ projectId }: JTBDTabProps) {
  const { data: report, isLoading, isError, error } = useJTBDReport(projectId);
  const generateMutation = useGenerateJTBD();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        <p className="text-gray-500 animate-pulse">Loading JTBD Report...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-red-50 p-6 rounded-xl border border-red-200 flex flex-col items-center">
        <p className="text-red-700 font-medium mb-4">Error loading report: {(error as any)?.message}</p>
        <button 
          onClick={() => generateMutation.mutate(projectId)}
          disabled={generateMutation.isPending}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
        >
          {generateMutation.isPending ? 'Generating...' : 'Try Generating Again'}
        </button>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="flex flex-col items-center justify-center py-24 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
        <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mb-4 text-indigo-600">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No JTBD Report Generated</h3>
        <p className="text-gray-500 max-w-md text-center mb-6">
          Generate a comprehensive Jobs To Be Done report to uncover the functional, emotional, and social goals of your customers.
        </p>
        <button 
          onClick={() => generateMutation.mutate(projectId)}
          disabled={generateMutation.isPending}
          className="px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 flex items-center space-x-2"
        >
          {generateMutation.isPending ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              <span>Generating AI Report...</span>
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              <span>Generate JTBD Report</span>
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Jobs To Be Done Analysis</h2>
          {report.generated_at && (
            <p className="text-sm text-gray-500 mt-1">Generated on {new Date(report.generated_at).toLocaleDateString()}</p>
          )}
        </div>
        <button 
          onClick={() => generateMutation.mutate(projectId)}
          disabled={generateMutation.isPending}
          className="px-4 py-2 bg-white border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          {generateMutation.isPending ? 'Regenerating...' : 'Regenerate'}
        </button>
      </div>

      {report.summary && (
        <section>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">Executive Summary</h3>
          <p className="text-gray-700 leading-relaxed text-lg bg-indigo-50 p-6 rounded-xl border border-indigo-100">{report.summary}</p>
        </section>
      )}

      <section>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">Functional Jobs</h3>
        <JobList jobs={report.functional_jobs} type="functional" />
      </section>

      <section>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">Emotional Jobs</h3>
        <JobList jobs={report.emotional_jobs} type="emotional" />
      </section>

      <section>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">Social Jobs</h3>
        <JobList jobs={report.social_jobs} type="social" />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <section>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">Pain Points</h3>
          <PainPointList points={report.pain_points} />
        </section>
        <section>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">Desired Outcomes</h3>
          <OutcomeList outcomes={report.desired_outcomes} />
        </section>
      </div>

      <section>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">Strategic Opportunities</h3>
        <OpportunityPanel opportunities={report.opportunities} />
      </section>

      <section>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">AI Recommendations</h3>
        <RecommendationPanel recommendations={report.recommendations} />
      </section>
    </div>
  );
}
