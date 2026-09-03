import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { ZoomIn, ZoomOut, Maximize, Copy, Download, DownloadCloud } from 'lucide-react';

interface Props {
  mermaidCode: string;
}

export function ERDiagramViewer({ mermaidCode }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgContent, setSvgContent] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'default',
      securityLevel: 'loose',
      fontFamily: 'Inter, sans-serif',
      er: {
        diagramPadding: 20,
        layoutDirection: 'TB',
        minEntityWidth: 100,
        minEntityHeight: 75,
        entityPadding: 15,
        stroke: 'gray',
        fill: '#f4f4f5',
        fontSize: 12,
        useMaxWidth: false
      }
    });
    
    const renderDiagram = async () => {
      try {
        if (!mermaidCode) return;
        const id = `mermaid-svg-${Math.random().toString(36).substr(2, 9)}`;
        const { svg } = await mermaid.render(id, mermaidCode);
        setSvgContent(svg);
        setError('');
      } catch (err: any) {
        console.error("Mermaid parsing error:", err);
        setError("Failed to render diagram. The schema syntax might be malformed.");
      }
    };
    
    renderDiagram();
  }, [mermaidCode]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(mermaidCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadSvg = () => {
    if (!svgContent) return;
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'productforge-er-diagram.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadMermaid = () => {
    const blob = new Blob([mermaidCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'productforge-er-diagram.mmd';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center text-red-500 font-medium p-6 text-center">
        {error}
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden flex flex-col group">
      
      {/* Floating Toolbar inside viewer */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="bg-white rounded-lg shadow-md border border-gray-200 flex flex-col overflow-hidden">
            <button onClick={handleCopyCode} title="Copy Mermaid Code" className="p-2 text-gray-500 hover:bg-gray-50 hover:text-indigo-600 border-b border-gray-100 transition-colors">
                <Copy className="w-4 h-4" />
            </button>
            <button onClick={downloadSvg} title="Export SVG" className="p-2 text-gray-500 hover:bg-gray-50 hover:text-indigo-600 border-b border-gray-100 transition-colors">
                <DownloadCloud className="w-4 h-4" />
            </button>
            <button onClick={downloadMermaid} title="Export .mmd" className="p-2 text-gray-500 hover:bg-gray-50 hover:text-indigo-600 transition-colors">
                <Download className="w-4 h-4" />
            </button>
        </div>
      </div>

      <TransformWrapper
        initialScale={1}
        minScale={0.1}
        maxScale={4}
        centerOnInit={true}
        wheel={{ step: 0.1 }}
      >
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            {/* Zoom Controls */}
            <div className="absolute bottom-4 right-4 z-10 bg-white rounded-lg shadow-md border border-gray-200 flex overflow-hidden">
              <button onClick={() => zoomIn()} className="p-2 text-gray-600 hover:bg-gray-50 hover:text-indigo-600 border-r border-gray-200">
                <ZoomIn className="w-4 h-4" />
              </button>
              <button onClick={() => zoomOut()} className="p-2 text-gray-600 hover:bg-gray-50 hover:text-indigo-600 border-r border-gray-200">
                <ZoomOut className="w-4 h-4" />
              </button>
              <button onClick={() => resetTransform()} className="p-2 text-gray-600 hover:bg-gray-50 hover:text-indigo-600">
                <Maximize className="w-4 h-4" />
              </button>
            </div>

            <TransformComponent wrapperStyle={{ width: '100%', height: '100%' }}>
              <div 
                ref={containerRef}
                className="w-full h-full flex items-center justify-center p-8 cursor-grab active:cursor-grabbing"
                dangerouslySetInnerHTML={{ __html: svgContent }}
              />
            </TransformComponent>
          </>
        )}
      </TransformWrapper>
    </div>
  );
}
