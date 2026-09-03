'use client';

import React, { useState, useMemo } from 'react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { VisFeature } from '../types';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  GitBranch,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Layers,
  Sparkles,
  Info,
  Maximize2,
} from 'lucide-react';

interface FeatureDependencyGraphProps {
  features: VisFeature[];
  onFeatureClick?: (f: VisFeature) => void;
  className?: string;
}

export const FeatureDependencyGraph: React.FC<FeatureDependencyGraphProps> = ({
  features,
  onFeatureClick,
  className = '',
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isLegendOpen, setIsLegendOpen] = useState(true);

  // Selected feature & its direct dependency network
  const selectedFeature = useMemo(
    () => features.find((f) => f.id === selectedNodeId) || null,
    [features, selectedNodeId]
  );

  const blockedByFeatures = useMemo(() => {
    if (!selectedFeature) return [];
    const deps = selectedFeature.dependencies || [];
    return features.filter((f) => deps.includes(f.name));
  }, [features, selectedFeature]);

  const blocksFeatures = useMemo(() => {
    if (!selectedFeature) return [];
    return features.filter((f) => (f.dependencies || []).includes(selectedFeature.name));
  }, [features, selectedFeature]);

  // Layout node coordinates (Tier 1: Foundation, Tier 2: Core Platform, Tier 3: Workflows, Tier 4: Output)
  const layoutNodes = useMemo(() => {
    return features.map((feat, idx) => {
      let tier = 1;
      const deps = feat.dependencies || [];
      if (deps.length === 0) tier = 1;
      else if (deps.length === 1 && (deps[0].includes('Auth') || deps[0].includes('Org'))) tier = 2;
      else if (deps.some((d) => d.includes('Validation') || d.includes('Workspace'))) tier = 3;
      else tier = 4;

      const nodesInTier = features.filter((f) => {
        const d = f.dependencies || [];
        if (tier === 1) return d.length === 0;
        if (tier === 2) return d.length === 1 && (d[0].includes('Auth') || d[0].includes('Org'));
        if (tier === 3) return d.some((item) => item.includes('Validation') || item.includes('Workspace'));
        return true;
      });

      const tierIndex = nodesInTier.findIndex((f) => f.id === feat.id);
      const x = (tier - 1) * 320 + 80;
      const y = tierIndex * 160 + 80;

      return {
        ...feat,
        x,
        y,
        tier,
      };
    });
  }, [features]);

  // Build edge connection paths
  const edges = useMemo(() => {
    const edgeList: { from: (typeof layoutNodes)[0]; to: (typeof layoutNodes)[0]; id: string }[] = [];
    layoutNodes.forEach((node) => {
      (node.dependencies || []).forEach((depName) => {
        const parentNode = layoutNodes.find((n) => n.name === depName);
        if (parentNode) {
          edgeList.push({
            from: parentNode,
            to: node,
            id: `${parentNode.id}->${node.id}`,
          });
        }
      });
    });
    return edgeList;
  }, [layoutNodes]);

  const getNodeBorder = (node: (typeof layoutNodes)[0]) => {
    if (selectedNodeId === node.id) {
      return 'border-indigo-600 ring-4 ring-indigo-400/50 bg-indigo-50/40';
    }
    if (blockedByFeatures.some((f) => f.id === node.id)) {
      return 'border-amber-500 ring-2 ring-amber-300 bg-amber-50/40';
    }
    if (blocksFeatures.some((f) => f.id === node.id)) {
      return 'border-purple-500 ring-2 ring-purple-300 bg-purple-50/40';
    }
    switch (node.moscow_category) {
      case 'Must Have':
        return 'border-emerald-300 hover:border-emerald-500';
      case 'Should Have':
        return 'border-blue-300 hover:border-blue-500';
      case 'Could Have':
        return 'border-amber-300 hover:border-amber-500';
      default:
        return 'border-slate-300 hover:border-slate-500';
    }
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'In Progress':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Blocked':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className={`relative rounded-2xl border border-slate-200 bg-slate-900 shadow-xl overflow-hidden ${className}`}>
      {/* Top Controls Overlay */}
      <div className="absolute top-4 left-4 z-20 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 rounded-xl bg-slate-950/80 px-3.5 py-2 text-white border border-slate-800 backdrop-blur-md text-xs font-bold shadow-lg">
          <GitBranch className="w-4 h-4 text-indigo-400" />
          <span>Interactive Feature Dependency Explorer</span>
        </div>
      </div>

      {/* Selected Node Inspector Drawer (Top Right Overlay) */}
      {selectedFeature && (
        <div className="absolute top-4 right-4 z-20 w-80 rounded-2xl bg-slate-950/95 p-4 text-white border border-slate-800 shadow-2xl backdrop-blur-md animate-in slide-in-from-right-4 duration-200 text-xs space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="font-bold text-sm text-white line-clamp-1">{selectedFeature.name}</h4>
              <span className="text-[10px] text-indigo-400 font-semibold">{selectedFeature.moscow_category}</span>
            </div>
            <button
              onClick={() => setSelectedNodeId(null)}
              className="text-slate-400 hover:text-white text-xs px-1"
            >
              ✕
            </button>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            <div className="flex justify-between text-slate-400">
              <span>Status:</span>
              <span className="font-bold text-slate-200">{selectedFeature.status || 'Ready'}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Effort:</span>
              <span className="font-bold text-slate-200">{selectedFeature.rice_effort} pts</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>RICE Score:</span>
              <span className="font-black text-indigo-400">{selectedFeature.rice_score.toFixed(1)}</span>
            </div>
          </div>

          {/* Blocked By List */}
          <div className="pt-2 border-t border-slate-800 space-y-1">
            <span className="font-bold text-[10px] uppercase text-amber-400 tracking-wider">
              Prerequisites (Blocked By):
            </span>
            {blockedByFeatures.length > 0 ? (
              <ul className="space-y-1 text-[11px] text-slate-300">
                {blockedByFeatures.map((f) => (
                  <li key={f.id} className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <span className="line-clamp-1">{f.name}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[11px] text-slate-500 italic">None (Root Foundation)</p>
            )}
          </div>

          {/* Blocks List */}
          <div className="pt-2 border-t border-slate-800 space-y-1">
            <span className="font-bold text-[10px] uppercase text-purple-400 tracking-wider">
              Unlocks Downstream (Blocks):
            </span>
            {blocksFeatures.length > 0 ? (
              <ul className="space-y-1 text-[11px] text-slate-300">
                {blocksFeatures.map((f) => (
                  <li key={f.id} className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                    <span className="line-clamp-1">{f.name}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[11px] text-slate-500 italic">Leaf Node (No downstream blockers)</p>
            )}
          </div>
        </div>
      )}

      {/* Main Pan-Zoom Graph Canvas */}
      <TransformWrapper
        initialScale={0.85}
        minScale={0.4}
        maxScale={2.0}
        centerOnInit
        limitToBounds={false}
      >
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            {/* Zoom Controls Toolbar */}
            <div className="absolute bottom-4 right-4 z-20 flex items-center gap-1.5 rounded-xl bg-slate-950/80 p-1.5 text-white border border-slate-800 backdrop-blur-md shadow-lg">
              <button
                onClick={() => zoomIn()}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => zoomOut()}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={() => resetTransform()}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                title="Reset View"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <TransformComponent
              wrapperClass="!w-full !h-[640px] cursor-grab active:cursor-grabbing bg-radial from-slate-900 to-slate-950"
              contentClass="!w-[1400px] !h-[800px] relative"
            >
              {/* SVG Connector Lines */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
                <defs>
                  <marker
                    id="arrowhead"
                    markerWidth="8"
                    markerHeight="6"
                    refX="7"
                    refY="3"
                    orient="auto"
                  >
                    <polygon points="0 0, 8 3, 0 6" fill="#6366f1" />
                  </marker>
                  <marker
                    id="arrowhead-highlight"
                    markerWidth="8"
                    markerHeight="6"
                    refX="7"
                    refY="3"
                    orient="auto"
                  >
                    <polygon points="0 0, 8 3, 0 6" fill="#a855f7" />
                  </marker>
                </defs>

                {edges.map((edge) => {
                  const startX = edge.from.x + 240;
                  const startY = edge.from.y + 40;
                  const endX = edge.to.x;
                  const endY = edge.to.y + 40;

                  const isHighlighted =
                    selectedNodeId === edge.from.id || selectedNodeId === edge.to.id;

                  const controlX1 = startX + 50;
                  const controlX2 = endX - 50;

                  return (
                    <path
                      key={edge.id}
                      d={`M ${startX} ${startY} C ${controlX1} ${startY}, ${controlX2} ${endY}, ${endX} ${endY}`}
                      fill="none"
                      stroke={isHighlighted ? '#a855f7' : '#334155'}
                      strokeWidth={isHighlighted ? 3 : 1.5}
                      strokeDasharray={isHighlighted ? 'none' : '4 4'}
                      markerEnd={isHighlighted ? 'url(#arrowhead-highlight)' : 'url(#arrowhead)'}
                      className="transition-all duration-300"
                    />
                  );
                })}
              </svg>

              {/* Node Cards on Canvas */}
              {layoutNodes.map((node) => {
                const isSelected = selectedNodeId === node.id;

                return (
                  <div
                    key={node.id}
                    onClick={() => {
                      setSelectedNodeId(node.id);
                      if (onFeatureClick) onFeatureClick(node);
                    }}
                    style={{
                      position: 'absolute',
                      left: `${node.x}px`,
                      top: `${node.y}px`,
                      width: '240px',
                    }}
                    className={`rounded-2xl border p-4 bg-white shadow-xl cursor-pointer transition-all duration-200 z-10 ${getNodeBorder(
                      node
                    )}`}
                  >
                    <div className="flex items-start justify-between gap-1 mb-1">
                      <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{node.name}</h4>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-semibold mb-2">
                      <span className="text-indigo-600 font-bold">{node.moscow_category}</span>
                      <span>RICE: {node.rice_score.toFixed(0)}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10px]">
                      <span
                        className={`inline-flex px-1.5 py-0.5 rounded font-bold border ${getStatusBadge(
                          node.status
                        )}`}
                      >
                        {node.status || 'Ready'}
                      </span>
                      <span className="text-slate-500 font-medium">{node.estimated_days}d est</span>
                    </div>
                  </div>
                );
              })}
            </TransformComponent>
          </>
        )}
      </TransformWrapper>
    </div>
  );
};
