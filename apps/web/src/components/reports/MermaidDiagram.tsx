'use client';

import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { ZoomIn, ZoomOut, Maximize } from 'lucide-react';

mermaid.initialize({
  startOnLoad: false,
  theme: 'base',
  themeVariables: {
    fontFamily: 'inherit',
    primaryColor: '#eef2ff',
    primaryTextColor: '#1e1b4b',
    primaryBorderColor: '#c7d2fe',
    lineColor: '#6366f1',
    secondaryColor: '#f8fafc',
    tertiaryColor: '#fff'
  },
  securityLevel: 'loose'
});

interface MermaidDiagramProps {
  chart: string;
  id?: string;
}

export default function MermaidDiagram({ chart, id = 'mermaid-chart' }: MermaidDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgContent, setSvgContent] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    
    const renderDiagram = async () => {
      try {
        if (!chart) return;
        
        setError(null);
        // Add random suffix to ensure unique ID across multiple diagrams
        const uniqueId = `${id}-${Math.random().toString(36).substr(2, 9)}`;
        const { svg } = await mermaid.render(uniqueId, chart);
        
        if (isMounted) {
          setSvgContent(svg);
        }
      } catch (err) {
        console.error('Mermaid rendering failed', err);
        if (isMounted) {
          setError('Failed to render diagram. The definition may be invalid.');
        }
      }
    };

    renderDiagram();
    
    return () => {
      isMounted = false;
    };
  }, [chart, id]);

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm font-mono overflow-x-auto">
        <p className="font-bold mb-2">Diagram Rendering Error:</p>
        <p>{error}</p>
        <pre className="mt-4 text-xs text-red-800">{chart}</pre>
      </div>
    );
  }

  if (!svgContent) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg border border-dashed border-gray-300">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="border rounded-xl bg-white overflow-hidden shadow-sm relative group">
      <TransformWrapper
        initialScale={1}
        minScale={0.5}
        maxScale={4}
        centerOnInit
        wheel={{ step: 0.1 }}
      >
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            <div className="absolute top-4 right-4 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 backdrop-blur-sm p-1 rounded-lg border shadow-sm">
              <button onClick={() => zoomIn()} className="p-1.5 hover:bg-gray-100 rounded text-gray-700" title="Zoom In">
                <ZoomIn className="w-4 h-4" />
              </button>
              <button onClick={() => zoomOut()} className="p-1.5 hover:bg-gray-100 rounded text-gray-700" title="Zoom Out">
                <ZoomOut className="w-4 h-4" />
              </button>
              <button onClick={() => resetTransform()} className="p-1.5 hover:bg-gray-100 rounded text-gray-700" title="Reset View">
                <Maximize className="w-4 h-4" />
              </button>
            </div>
            
            <div className="w-full h-[500px] cursor-grab active:cursor-grabbing bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]">
              <TransformComponent wrapperClass="w-full h-full" contentClass="w-full h-full flex items-center justify-center p-8">
                <div 
                  ref={containerRef}
                  className="mermaid-wrapper max-w-full max-h-full"
                  dangerouslySetInnerHTML={{ __html: svgContent }}
                />
              </TransformComponent>
            </div>
          </>
        )}
      </TransformWrapper>
    </div>
  );
}
