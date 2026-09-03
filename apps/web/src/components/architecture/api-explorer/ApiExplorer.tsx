'use client';

import React, { useState } from 'react';
import { ApiEndpoint } from '@/features/architecture/types';
import {
  Code,
  Search,
  Lock,
  Unlock,
  Copy,
  Check,
  ChevronDown,
  ChevronRight,
  Send,
  Layers,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';

interface ApiExplorerProps {
  endpoints: ApiEndpoint[];
  selectedEndpointId?: string | null;
  onSelectEndpoint?: (id: string) => void;
}

export const ApiExplorer: React.FC<ApiExplorerProps> = ({
  endpoints,
  selectedEndpointId: controlledId,
  onSelectEndpoint,
}) => {
  const [methodFilter, setMethodFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedEndpoints, setExpandedEndpoints] = useState<Record<string, boolean>>({
    [endpoints[0]?.id || '']: true,
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredEndpoints = endpoints.filter((ep) => {
    const matchesMethod = methodFilter === 'ALL' || ep.method === methodFilter;
    const matchesSearch =
      ep.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ep.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ep.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesMethod && matchesSearch;
  });

  const toggleExpand = (id: string) => {
    setExpandedEndpoints((prev) => ({ ...prev, [id]: !prev[id] }));
    if (onSelectEndpoint) onSelectEndpoint(id);
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success('Copied payload to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getMethodBadge = (method: string) => {
    switch (method) {
      case 'GET':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'POST':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'PUT':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'DELETE':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      default:
        return 'bg-purple-100 text-purple-800 border-purple-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
            <Code className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Swagger-Style API Explorer</h3>
            <p className="text-xs text-slate-500">
              Explore contract schemas, request payloads, response objects, and security scopes.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Method Filter Buttons */}
          <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs font-bold">
            {['ALL', 'GET', 'POST', 'PUT', 'DELETE'].map((m) => (
              <button
                key={m}
                onClick={() => setMethodFilter(m)}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  methodFilter === m ? 'bg-white text-indigo-600 shadow-2xs' : 'text-slate-600'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <input
            type="text"
            placeholder="Filter by route..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 w-44"
          />
        </div>
      </div>

      {/* Endpoints Accordion List */}
      <div className="space-y-4">
        {filteredEndpoints.map((endpoint) => {
          const isExpanded = expandedEndpoints[endpoint.id];

          return (
            <div
              key={endpoint.id}
              className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden transition-all"
            >
              {/* Endpoint Header Strip */}
              <div
                onClick={() => toggleExpand(endpoint.id)}
                className="flex items-center justify-between p-4 bg-slate-50/70 hover:bg-slate-100/70 cursor-pointer transition-colors border-b border-slate-100"
              >
                <div className="flex items-center gap-3">
                  <button className="p-1 text-slate-400">
                    {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </button>
                  <span
                    className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-black border ${getMethodBadge(
                      endpoint.method
                    )}`}
                  >
                    {endpoint.method}
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-900">{endpoint.path}</span>
                  <span className="text-xs text-slate-500 font-medium hidden md:inline">
                    — {endpoint.summary}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[10px] bg-slate-200/80 text-slate-700 font-bold px-2 py-0.5 rounded-full">
                    {endpoint.category}
                  </span>
                  {endpoint.auth_required ? (
                    <span className="inline-flex items-center gap-1 text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 font-bold">
                      <Lock className="w-2.5 h-2.5" /> Auth
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded font-bold">
                      <Unlock className="w-2.5 h-2.5" /> Public
                    </span>
                  )}
                </div>
              </div>

              {/* Endpoint Expanded Body */}
              {isExpanded && (
                <div className="p-5 space-y-5 animate-in slide-in-from-top-2 duration-150 text-xs">
                  <div>
                    <h5 className="font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                      Endpoint Description
                    </h5>
                    <p className="text-slate-600 leading-relaxed">{endpoint.description}</p>
                  </div>

                  {/* Headers */}
                  {endpoint.headers && endpoint.headers.length > 0 && (
                    <div>
                      <h5 className="font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1.5">
                        Required Headers
                      </h5>
                      <div className="flex flex-wrap gap-2">
                        {endpoint.headers.map((h, i) => (
                          <span
                            key={i}
                            className="font-mono text-[11px] bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200"
                          >
                            {h}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 2-Column Payloads: Request Body + Response Schema */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Request Body */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                          Sample Request Payload (JSON)
                        </span>
                        {endpoint.request_body && (
                          <button
                            onClick={() =>
                              handleCopy(JSON.stringify(endpoint.request_body, null, 2), `req_${endpoint.id}`)
                            }
                            className="p-1 rounded text-slate-400 hover:text-slate-700 transition-colors"
                            title="Copy Request"
                          >
                            {copiedId === `req_${endpoint.id}` ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </div>

                      <div className="rounded-xl bg-slate-900 text-slate-100 p-4 font-mono text-[11px] overflow-x-auto min-h-[120px] max-h-[220px]">
                        {endpoint.request_body ? (
                          <pre>{JSON.stringify(endpoint.request_body, null, 2)}</pre>
                        ) : (
                          <span className="text-slate-500 italic">No request body required</span>
                        )}
                      </div>
                    </div>

                    {/* Response Schema */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                          200 OK Response Schema (JSON)
                        </span>
                        <button
                          onClick={() =>
                            handleCopy(
                              JSON.stringify(endpoint.response_schema, null, 2),
                              `res_${endpoint.id}`
                            )
                          }
                          className="p-1 rounded text-slate-400 hover:text-slate-700 transition-colors"
                          title="Copy Response"
                        >
                          {copiedId === `res_${endpoint.id}` ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      <div className="rounded-xl bg-slate-900 text-emerald-400 p-4 font-mono text-[11px] overflow-x-auto min-h-[120px] max-h-[220px]">
                        <pre>{JSON.stringify(endpoint.response_schema, null, 2)}</pre>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filteredEndpoints.length === 0 && (
          <div className="p-12 text-center rounded-2xl border border-dashed border-slate-200 bg-white text-slate-400 text-xs font-semibold">
            No matching API routes found.
          </div>
        )}
      </div>
    </div>
  );
};
