import React, { useState, useMemo } from 'react';
import { Search, Key, Box, Braces } from 'lucide-react';

interface Props {
  spec: any;
}

export function ApiEndpointExplorer({ spec }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEndpoint, setSelectedEndpoint] = useState<{path: string, method: string, data: any} | null>(null);

  const endpoints = useMemo(() => {
    if (!spec?.paths) return [];
    const list: any[] = [];
    Object.keys(spec.paths).forEach(path => {
      Object.keys(spec.paths[path]).forEach(method => {
        list.push({
          path,
          method: method.toUpperCase(),
          data: spec.paths[path][method]
        });
      });
    });
    return list;
  }, [spec]);

  const filteredEndpoints = endpoints.filter(ep => 
    ep.path.toLowerCase().includes(searchQuery.toLowerCase()) || 
    ep.data.summary?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const methodColors: Record<string, string> = {
    GET: 'bg-blue-100 text-blue-700',
    POST: 'bg-green-100 text-green-700',
    PUT: 'bg-orange-100 text-orange-700',
    PATCH: 'bg-amber-100 text-amber-700',
    DELETE: 'bg-red-100 text-red-700'
  };

  return (
    <div className="flex h-full">
      {/* Left Pane - List */}
      <div className="w-1/3 border-r border-gray-100 flex flex-col bg-gray-50/50">
        <div className="p-4 border-b border-gray-100">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search endpoints..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {filteredEndpoints.map((ep, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedEndpoint(ep)}
              className={`w-full text-left p-3 rounded-lg mb-1 flex flex-col gap-1 transition-colors ${selectedEndpoint?.path === ep.path && selectedEndpoint?.method === ep.method ? 'bg-indigo-50 border border-indigo-100' : 'hover:bg-gray-100 border border-transparent'}`}
            >
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${methodColors[ep.method] || 'bg-gray-200 text-gray-700'}`}>
                  {ep.method}
                </span>
                <span className="text-sm font-mono text-gray-700 truncate" title={ep.path}>{ep.path}</span>
              </div>
              <span className="text-xs text-gray-500 truncate">{ep.data.summary}</span>
            </button>
          ))}
          {filteredEndpoints.length === 0 && (
            <div className="p-4 text-center text-sm text-gray-500">No endpoints found.</div>
          )}
        </div>
      </div>

      {/* Right Pane - Details */}
      <div className="w-2/3 flex flex-col bg-white overflow-y-auto">
        {!selectedEndpoint ? (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8 text-center">
            <Network className="w-12 h-12 mb-4 text-gray-200" />
            <p className="font-medium text-gray-600">Select an endpoint</p>
            <p className="text-sm">Choose an endpoint from the sidebar to view its specification.</p>
          </div>
        ) : (
          <div className="p-8 pb-20">
            {/* Header */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-2">
                <span className={`text-sm font-bold px-2.5 py-1 rounded-md ${methodColors[selectedEndpoint.method] || 'bg-gray-200 text-gray-700'}`}>
                  {selectedEndpoint.method}
                </span>
                <h2 className="text-2xl font-mono text-gray-900">{selectedEndpoint.path}</h2>
              </div>
              <h1 className="text-xl font-bold text-gray-900 mb-2">{selectedEndpoint.data.summary}</h1>
              <p className="text-gray-600">{selectedEndpoint.data.description}</p>
            </div>

            {/* Authentication */}
            {selectedEndpoint.data.security && (
                <div className="mb-8 p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-start gap-3">
                    <Key className="w-5 h-5 text-gray-500 mt-0.5" />
                    <div>
                        <h3 className="font-bold text-gray-900 text-sm">Authentication Required</h3>
                        <p className="text-sm text-gray-600">This endpoint requires a valid authorization token.</p>
                    </div>
                </div>
            )}

            {/* Parameters */}
            {selectedEndpoint.data.parameters?.length > 0 && (
              <div className="mb-8">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Box className="w-5 h-5 text-gray-400" />
                  Parameters
                </h3>
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-gray-700 uppercase text-xs">
                      <tr>
                        <th className="px-4 py-3 font-bold border-b border-gray-200">Name</th>
                        <th className="px-4 py-3 font-bold border-b border-gray-200">In</th>
                        <th className="px-4 py-3 font-bold border-b border-gray-200">Type</th>
                        <th className="px-4 py-3 font-bold border-b border-gray-200">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {selectedEndpoint.data.parameters.map((param: any, idx: number) => (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-mono text-indigo-600">
                            {param.name} {param.required && <span className="text-red-500">*</span>}
                          </td>
                          <td className="px-4 py-3 text-gray-500">{param.in}</td>
                          <td className="px-4 py-3 font-mono text-gray-500">{param.schema?.type || 'string'}</td>
                          <td className="px-4 py-3 text-gray-600">{param.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Request Body */}
            {selectedEndpoint.data.requestBody && (
                <div className="mb-8">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <Braces className="w-5 h-5 text-gray-400" />
                        Request Body {selectedEndpoint.data.requestBody.required && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full ml-2">Required</span>}
                    </h3>
                    <div className="bg-gray-900 rounded-xl p-4 overflow-x-auto">
                        <pre className="text-sm font-mono text-green-400">
                            {JSON.stringify(selectedEndpoint.data.requestBody.content?.['application/json']?.schema || selectedEndpoint.data.requestBody, null, 2)}
                        </pre>
                    </div>
                </div>
            )}

            {/* Responses */}
            {selectedEndpoint.data.responses && (
                <div className="mb-8">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <Braces className="w-5 h-5 text-gray-400" />
                        Responses
                    </h3>
                    <div className="space-y-4">
                        {Object.keys(selectedEndpoint.data.responses).map((statusCode) => {
                            const response = selectedEndpoint.data.responses[statusCode];
                            const isSuccess = statusCode.startsWith('2');
                            return (
                                <div key={statusCode} className="border border-gray-200 rounded-xl overflow-hidden">
                                    <div className={`px-4 py-2 border-b font-bold flex items-center gap-2 ${isSuccess ? 'bg-green-50 border-green-100 text-green-800' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>
                                        <span className={`px-2 py-0.5 rounded text-xs text-white ${isSuccess ? 'bg-green-600' : 'bg-gray-600'}`}>{statusCode}</span>
                                        {response.description}
                                    </div>
                                    {response.content && (
                                        <div className="bg-gray-900 p-4 overflow-x-auto">
                                            <pre className="text-sm font-mono text-indigo-300">
                                                {JSON.stringify(response.content['application/json']?.schema || response.content, null, 2)}
                                            </pre>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
}

// Dummy icon for empty state
function Network(props: any) {
    return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/></svg>;
}
