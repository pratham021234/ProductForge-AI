import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { ZoomIn, ZoomOut, Maximize, AlertCircle } from 'lucide-react';

interface Props {
  mermaidCode: string;
  onNodeClick: (id: string) => void;
}

// Simple deterministic hash for mermaid IDs
const getHash = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash).toString(16);
};

export function SystemDiagramViewer({ mermaidCode, onNodeClick }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgContent, setSvgContent] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'default',
      securityLevel: 'loose',
      fontFamily: 'Inter, sans-serif',
      flowchart: {
        htmlLabels: true,
        curve: 'basis',
      }
    });

    const renderDiagram = async () => {
      if (!containerRef.current || !mermaidCode) return;
      setError(null);
      
      try {
        const id = `system-mermaid-${getHash(mermaidCode)}-${Date.now()}`;
        const { svg } = await mermaid.render(id, mermaidCode);
        setSvgContent(svg);
      } catch (err: any) {
        console.error("Mermaid Render Error:", err);
        setError("Failed to render the architecture diagram. The generated Mermaid code might be malformed.");
      }
    };

    renderDiagram();
  }, [mermaidCode]);

  // Handle clicking on nodes by intercepting clicks on the SVG container
  const handleSvgClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    // Walk up the DOM to see if we clicked inside a node group
    let current: HTMLElement | null = target;
    while (current && current.tagName !== 'svg') {
        if (current.classList.contains('node')) {
            // Mermaid adds an ID like 'node-nextjs_frontend-1', we can try to extract it
            // Or look for an attribute. Typically, the ID matches the text or can be mapped.
            // A simple heuristic for this UI: extract the text content of the node label and match it, 
            // or rely on the `id` attribute.
            const id = current.getAttribute('id');
            // The ID is usually of the format `flowchart-component_id-number`
            if (id) {
                // Heuristic parsing: extract `component_id`
                const parts = id.split('-');
                if (parts.length >= 2) {
                    // Try to guess the ID. This is a best effort since mermaid injects a bunch of stuff
                    // Usually the middle part is the original ID if we didn't use spaces in the node declaration.
                    // Another way is parsing the class.
                    onNodeClick(parts[1]); 
                }
            }
            break;
        }
        current = current.parentElement;
    }
  };

  return (
    <div className="w-full h-full relative group bg-white">
      {error ? (
        <div className="absolute inset-0 flex items-center justify-center p-8">
            <div className="bg-red-50 text-red-700 p-6 rounded-xl border border-red-200 text-center max-w-md">
                <AlertCircle className="w-10 h-10 mx-auto mb-4 text-red-500" />
                <h3 className="font-bold mb-2">Diagram Rendering Failed</h3>
                <p className="text-sm mb-4">{error}</p>
                <div className="text-left bg-white p-3 rounded border border-red-100 overflow-auto max-h-32 text-xs font-mono text-red-900">
                    {mermaidCode}
                </div>
            </div>
        </div>
      ) : (
        <TransformWrapper
            initialScale={1}
            minScale={0.1}
            maxScale={4}
            centerOnInit={true}
        >
            {({ zoomIn, zoomOut, resetTransform }) => (
            <>
                <div className="absolute bottom-4 left-4 z-10 flex flex-col gap-2 bg-white p-1 rounded-lg shadow border border-gray-200 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => zoomIn()} className="p-2 hover:bg-gray-100 rounded text-gray-700" title="Zoom In"><ZoomIn className="w-4 h-4" /></button>
                <button onClick={() => zoomOut()} className="p-2 hover:bg-gray-100 rounded text-gray-700" title="Zoom Out"><ZoomOut className="w-4 h-4" /></button>
                <button onClick={() => resetTransform()} className="p-2 hover:bg-gray-100 rounded text-gray-700" title="Reset"><Maximize className="w-4 h-4" /></button>
                </div>
                
                <TransformComponent wrapperClass="!w-full !h-full" contentClass="!w-full !h-full flex items-center justify-center p-8">
                    <div 
                        ref={containerRef}
                        className="w-full h-full flex items-center justify-center [&>svg]:max-w-full [&>svg]:max-h-full cursor-grab active:cursor-grabbing"
                        dangerouslySetInnerHTML={{ __html: svgContent }}
                        onClick={handleSvgClick}
                    />
                </TransformComponent>
            </>
            )}
        </TransformWrapper>
      )}
    </div>
  );
}
