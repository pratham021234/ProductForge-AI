import React, { useMemo } from 'react';
import { Server, ArrowRight, ShieldCheck, Zap, Activity } from 'lucide-react';

interface Props {
  spec: any;
  selectedComponentId: string | null;
}

export function SystemInspector({ spec, selectedComponentId }: Props) {
  
  // Try to find the selected component accurately, even if Mermaid mangled the ID a bit
  const selectedComponent = useMemo(() => {
    if (!selectedComponentId) return null;
    return spec.components?.find((c: any) => 
        c.id === selectedComponentId || 
        selectedComponentId.includes(c.id) || 
        c.id.includes(selectedComponentId)
    );
  }, [spec, selectedComponentId]);

  if (selectedComponent) {
      return (
          <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                  <div className="bg-indigo-100 text-indigo-700 p-2 rounded-lg">
                      <Server className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{selectedComponent.name}</h3>
                    <p className="text-sm font-mono text-gray-500">{selectedComponent.id}</p>
                  </div>
              </div>

              <div className="space-y-6">
                  <div>
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Details</h4>
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 space-y-2">
                          <div className="flex justify-between text-sm">
                              <span className="text-gray-500">Type</span>
                              <span className="font-medium text-gray-900 capitalize">{selectedComponent.type}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                              <span className="text-gray-500">Technology</span>
                              <span className="font-medium text-gray-900">{selectedComponent.technology}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                              <span className="text-gray-500">Layer</span>
                              <span className="font-medium text-gray-900 capitalize">{selectedComponent.layer}</span>
                          </div>
                      </div>
                  </div>

                  <div>
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Description</h4>
                      <p className="text-sm text-gray-700 leading-relaxed">{selectedComponent.description}</p>
                  </div>

                  {selectedComponent.responsibilities?.length > 0 && (
                      <div>
                          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Responsibilities</h4>
                          <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                              {selectedComponent.responsibilities.map((r: string, i: number) => (
                                  <li key={i}>{r}</li>
                              ))}
                          </ul>
                      </div>
                  )}

                  {/* Connected Relationships */}
                  <div>
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Connections</h4>
                      <div className="space-y-2">
                          {spec.relationships?.filter((r: any) => r.source === selectedComponent.id).map((r: any, i: number) => (
                              <div key={`out-${i}`} className="bg-white border border-gray-200 rounded-lg p-3 text-sm flex items-center gap-2">
                                  <span className="font-bold text-indigo-600 truncate max-w-[100px]">{r.label}</span>
                                  <ArrowRight className="w-4 h-4 text-gray-400 shrink-0" />
                                  <span className="text-gray-700 truncate">{spec.components?.find((c:any) => c.id === r.target)?.name || r.target}</span>
                              </div>
                          ))}
                          {spec.relationships?.filter((r: any) => r.target === selectedComponent.id).map((r: any, i: number) => (
                              <div key={`in-${i}`} className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-sm flex items-center gap-2">
                                  <span className="text-gray-500 truncate">{spec.components?.find((c:any) => c.id === r.source)?.name || r.source}</span>
                                  <ArrowRight className="w-4 h-4 text-gray-400 shrink-0" />
                                  <span className="font-bold text-gray-600 truncate max-w-[100px]">{r.label}</span>
                              </div>
                          ))}
                      </div>
                  </div>
              </div>
          </div>
      );
  }

  // Default Overview State
  return (
    <div className="p-6">
        <div className="mb-8">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Architecture Overview</h3>
            <p className="text-sm text-gray-600 leading-relaxed">{spec.description}</p>
        </div>

        {spec.data_flows?.length > 0 && (
            <div className="mb-8">
                <h4 className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-4 border-b pb-2">
                    <Activity className="w-4 h-4 text-blue-500" /> Key Data Flows
                </h4>
                <div className="space-y-4">
                    {spec.data_flows.map((flow: any, i: number) => (
                        <div key={i} className="bg-blue-50/50 border border-blue-100 rounded-xl p-4">
                            <h5 className="font-bold text-blue-900 text-sm mb-1">{flow.name}</h5>
                            <p className="text-xs text-blue-700 mb-3">{flow.description}</p>
                            <div className="space-y-2 relative before:absolute before:inset-0 before:ml-2.5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-blue-200 before:to-transparent">
                                {flow.steps?.map((step: any, j: number) => (
                                    <div key={j} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                        <div className="flex items-center justify-center w-5 h-5 rounded-full border border-white bg-blue-500 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 text-[10px] font-bold z-10">
                                            {step.step}
                                        </div>
                                        <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] p-2 rounded-lg bg-white border border-blue-100 shadow-sm text-xs">
                                            <span className="font-bold block text-gray-900">{spec.components?.find((c:any) => c.id === step.component_id)?.name || step.component_id}</span>
                                            <span className="text-gray-500">{step.action}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {spec.bottlenecks?.length > 0 && (
            <div className="mb-8">
                <h4 className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-4 border-b pb-2">
                    <Zap className="w-4 h-4 text-amber-500" /> Scaling & Bottlenecks
                </h4>
                <div className="space-y-3">
                    {spec.bottlenecks.map((b: any, i: number) => (
                        <div key={i} className="bg-amber-50 border border-amber-100 rounded-lg p-3">
                            <div className="text-xs font-bold text-amber-800 mb-1">{spec.components?.find((c:any) => c.id === b.component_id)?.name || b.component_id}</div>
                            <p className="text-xs text-amber-700 font-medium mb-1"><span className="text-amber-900">Risk:</span> {b.risk}</p>
                            <p className="text-xs text-amber-700"><span className="text-amber-900">Recommendation:</span> {b.recommendation}</p>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {spec.security?.length > 0 && (
            <div className="mb-8">
                <h4 className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-4 border-b pb-2">
                    <ShieldCheck className="w-4 h-4 text-green-500" /> Security Posture
                </h4>
                <div className="space-y-2">
                    {spec.security.map((s: any, i: number) => (
                        <div key={i} className="flex items-start gap-2 text-sm">
                            <ShieldCheck className={`w-4 h-4 shrink-0 mt-0.5 ${s.status?.toLowerCase() === 'implemented' ? 'text-green-500' : 'text-gray-400'}`} />
                            <div>
                                <span className="font-medium text-gray-900">{s.feature}</span>
                                <span className="text-xs text-gray-500 block">{s.status}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {spec.decisions?.length > 0 && (
            <div className="mb-8">
                <h4 className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-4 border-b pb-2">
                    Architecture Decisions
                </h4>
                <div className="space-y-4">
                    {spec.decisions.map((d: any, i: number) => (
                        <div key={i} className="text-sm">
                            <div className="font-bold text-gray-900 mb-1">{d.decision}</div>
                            <p className="text-gray-600 mb-2">{d.reason}</p>
                            <div className="bg-gray-50 border border-gray-100 p-2 rounded text-xs text-gray-500">
                                <span className="font-bold">Rejected Alternative:</span> {d.alternative} ({d.why_rejected})
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}
    </div>
  );
}
