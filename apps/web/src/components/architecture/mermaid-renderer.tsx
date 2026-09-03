'use client';

import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize,
  Minimize,
  Copy,
  Check,
  Download,
  DownloadCloud,
  Moon,
  Sun,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';

interface MermaidRendererProps {
  code: string;
  className?: string;
  title?: string;
  initialTheme?: 'default' | 'dark';
}

export const MermaidRenderer: React.FC<MermaidRendererProps> = ({
  code,
  className = '',
  title = 'Architecture Diagram',
  initialTheme = 'default',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgContent, setSvgContent] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [theme, setTheme] = useState<'default' | 'dark'>(initialTheme);
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: theme === 'dark' ? 'dark' : 'default',
      securityLevel: 'loose',
      fontFamily: 'Inter, sans-serif',
      themeVariables: {
        fontSize: '12px',
        primaryColor: theme === 'dark' ? '#312e81' : '#e0e7ff',
        primaryTextColor: theme === 'dark' ? '#f8fafc' : '#1e1b4b',
        primaryBorderColor: '#6366f1',
        lineColor: '#6366f1',
        secondaryColor: theme === 'dark' ? '#1e293b' : '#f8fafc',
        tertiaryColor: theme === 'dark' ? '#0f172a' : '#ffffff',
      },
    });

    const renderSvg = async () => {
      if (!code) return;
      try {
        const uniqueId = `mermaid_${Math.random().toString(36).substring(2, 9)}`;
        const { svg } = await mermaid.render(uniqueId, code);
        setSvgContent(svg);
        setError('');
      } catch (err: any) {
        console.error('Mermaid render error:', err);
        setError('Failed to compile Mermaid syntax.');
      }
    };

    renderSvg();
  }, [code, theme]);

  const handleCopySource = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    toast.success('Mermaid source code copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSvg = () => {
    if (!svgContent) return;
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/\s+/g, '_')}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Downloaded SVG diagram!');
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'default' ? 'dark' : 'default'));
  };

  return (
    <div
      className={`relative rounded-2xl border ${
        theme === 'dark' ? 'border-slate-800 bg-slate-950 text-white' : 'border-slate-200 bg-slate-50/50 text-slate-900'
      } shadow-xs overflow-hidden flex flex-col transition-colors ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none h-screen w-screen' : className
      }`}
    >
      {/* Top Floating Control Bar */}
      <div
        className={`flex items-center justify-between p-3 border-b ${
          theme === 'dark' ? 'border-slate-800 bg-slate-900/90' : 'border-slate-200 bg-white/90'
        } backdrop-blur-md z-10`}
      >
        <div className="flex items-center gap-2">
          <span className="text-xs font-black uppercase tracking-wider">{title}</span>
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-lg border border-slate-200/50 text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors"
            title="Toggle Light/Dark Theme"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>

          {/* Copy Source */}
          <button
            onClick={handleCopySource}
            className="p-1.5 rounded-lg border border-slate-200/50 text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors"
            title="Copy Mermaid Code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          {/* Download SVG */}
          <button
            onClick={handleDownloadSvg}
            className="p-1.5 rounded-lg border border-slate-200/50 text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors"
            title="Download SVG"
          >
            <DownloadCloud className="w-3.5 h-3.5" />
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg border border-slate-200/50 text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize className="w-3.5 h-3.5" /> : <Maximize className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Main Pan-Zoom Viewer Canvas */}
      <div className="relative flex-1 min-h-[500px] overflow-hidden flex items-center justify-center">
        {error ? (
          <div className="flex flex-col items-center gap-2 p-6 text-center text-rose-500">
            <AlertCircle className="w-6 h-6" />
            <p className="text-xs font-bold">{error}</p>
          </div>
        ) : (
          <TransformWrapper
            initialScale={1.0}
            minScale={0.2}
            maxScale={3.5}
            centerOnInit
            limitToBounds={false}
          >
            {({ zoomIn, zoomOut, resetTransform }) => (
              <>
                {/* Zoom Floating Buttons */}
                <div
                  className={`absolute bottom-4 right-4 z-20 flex items-center gap-1 rounded-xl p-1 shadow-lg border backdrop-blur-md ${
                    theme === 'dark'
                      ? 'bg-slate-900/80 border-slate-800 text-white'
                      : 'bg-white/80 border-slate-200 text-slate-700'
                  }`}
                >
                  <button
                    onClick={() => zoomIn()}
                    className="p-1.5 rounded-lg hover:bg-slate-200/50 dark:hover:bg-slate-800"
                    title="Zoom In"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => zoomOut()}
                    className="p-1.5 rounded-lg hover:bg-slate-200/50 dark:hover:bg-slate-800"
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => resetTransform()}
                    className="p-1.5 rounded-lg hover:bg-slate-200/50 dark:hover:bg-slate-800"
                    title="Reset Zoom"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>

                <TransformComponent
                  wrapperClass="!w-full !h-full cursor-grab active:cursor-grabbing"
                  contentClass="!w-full !h-full flex items-center justify-center p-8"
                >
                  <div
                    ref={containerRef}
                    dangerouslySetInnerHTML={{ __html: svgContent }}
                    className="w-full flex items-center justify-center"
                  />
                </TransformComponent>
              </>
            )}
          </TransformWrapper>
        )}
      </div>
    </div>
  );
};
