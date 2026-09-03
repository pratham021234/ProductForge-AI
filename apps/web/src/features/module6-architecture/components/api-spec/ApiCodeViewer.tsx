import React, { useMemo, useState } from 'react';
import * as yaml from 'js-yaml';
import { Download, Copy, Check } from 'lucide-react';

interface Props {
  spec: any;
  format: 'json' | 'yaml';
}

export function ApiCodeViewer({ spec, format }: Props) {
  const [copied, setCopied] = useState(false);

  const codeString = useMemo(() => {
    try {
      if (format === 'json') {
        return JSON.stringify(spec, null, 2);
      } else {
        return yaml.dump(spec, { indent: 2, lineWidth: -1 });
      }
    } catch (err) {
      console.error("Error formatting spec:", err);
      return "Error formatting specification.";
    }
  }, [spec, format]);

  const handleCopy = () => {
    navigator.clipboard.writeText(codeString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([codeString], { type: format === 'json' ? 'application/json' : 'text/yaml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `openapi.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e]">
      <div className="flex items-center justify-between p-3 border-b border-gray-800 bg-[#2d2d2d]">
        <span className="text-gray-300 text-sm font-mono font-medium ml-2">openapi.{format}</span>
        <div className="flex items-center gap-2">
            <button 
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#3e3e42] hover:bg-[#4e4e52] text-gray-200 text-xs font-medium rounded transition-colors"
            >
                {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
            </button>
            <button 
                onClick={handleDownload}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded transition-colors"
            >
                <Download className="w-3.5 h-3.5" />
                Download
            </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto p-4">
        <pre className={`text-sm font-mono ${format === 'json' ? 'text-[#ce9178]' : 'text-[#9cdcfe]'}`}>
          {codeString}
        </pre>
      </div>
    </div>
  );
}
