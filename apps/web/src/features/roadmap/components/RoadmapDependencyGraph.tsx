'use client';

import React, { useState, useMemo } from 'react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { RoadmapData, RoadmapFeature } from '../types';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  GitBranch,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  Layers,
  Sparkles,
} from 'lucide-react';

interface RoadmapDependencyGraphProps {
  roadmap: RoadmapData;
  onFeatureClick?: (f: RoadmapFeature) => void;
  className?: string;
}

export const RoadmapDependencyGraph: React.FC<RoadmapDependencyGraphProps> = ({
  roadmap,
  onFeatureClick,
  className = '',
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Flatten all features
  const allFeatures = useMemo(() => {
    const list: RoadmapFeature[] = [];
    roadmap.quarters.forEach((q) => {
      q.features.forEach((f) => list.push(f));
    });
    return list;
  }, [roadmap]);

  const selectedFeature = useMemo(
    () => allFeatures.find((f) => f.id === selectedNodeId) || null,
    [allFeatures, selectedNodeId]
  );

  const blockedBy = useMemo(() => {
    if (!selectedFeature) return [];
    const deps = selectedFeature.dependencies || [];
    return allFeatures.filter((f) => deps.includes(f.name));
  }, [allFeatures, selectedFeature]);

  const blocks = useMemo(() => {
    if (!selectedFeature) return [];
    return allFeatures.filter((f) => (f.dependencies || []).includes(selectedFeature.name));
  }, [allFeatures, selectedFeature]);

  // Layout node coordinates by quarter index (Tier 1: Q1, Tier 2: Q2, Tier 3: Q3, Tier 4: Q4)
  const layoutNodes = useMemo(() => {
    return allFeatures.map((feat, idx) => {
      let tier = 1;
      roadmap.quarters.forEach((q, qIdx) => {
        if (q.features.some((f) => f.id === feat.id)) {
          tier = qIdx + 1;
        }
      });

      const quarterFeatures = roadmap.quarters[tier - 1]?.features || [];
      const tierIndex = quarterFeatures.findIndex((f) => f.id === feat.id);

      const x = (tier - 1) * 320 + 80;
      const y = tierIndex * 150 + 80;

      return {
        ...feat,
        x,
        y,
        tier,
      };
    });
  }, [allFeatures, roadmap.quarters]);

  // Connectors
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

  return (
    <div className={`relative rounded-2xl border border-slate-200 bg-slate-950 shadow-xl overflow-hidden ${className}`}>
      {/* Top Banner */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-2 rounded-xl bg-slate-900/80 px-3.5 py-2 text-white border border-slate-800 backdrop-blur-md text-xs font-bold shadow-lg">
        <GitBranch className="w-4 h-4 text-indigo-400" />
        <span>Roadmap Dependency & Blocker Architecture</span>
      </div>

      {/* Selected Node Inspector (Top Right) */}
      {selectedFeature && (
        <div className="absolute top-4 right-4 z-20 w-80 rounded-2xl bg-slate-900/95 p-4 text-white border border-slate-800 shadow-2xl backdrop-blur-md animate-in slide-in-from-right-4 duration-200 text-xs space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="font-bold text-sm text-white line-clamp-1">{selectedFeature.name}</h4>
              <span className="text-[10px] text-indigo-400 font-semibold">{selectedFeature.status}</span>
            </div>
            <button onClick={() => setSelectedNodeId(null)} className="text-slate-400 hover:text-white">
              ✕
            </button>
          </div>

          <div className="pt-2 border-t border-slate-800 space-y-1">
            <span className="font-bold text-[10px] uppercase text-amber-400 tracking-wider">
              Prerequisites (Blocked By):
            </span>
            {blockedBy.length > 0 ? (
              <ul className="space-y-1 text-[11px] text-slate-300">
                {blockedBy.map((f) => (
                  <li key={f.id} className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <span className="line-clamp-1">{f.name}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[11px] text-slate-500 italic">Root Platform Foundation</p>
            )}
          </div>

          <div className="pt-2 border-t border-slate-800 space-y-1">
            <span className="font-bold text-[10px] uppercase text-purple-400 tracking-wider">
              Unlocks Downstream (Blocks):
            </span>
            {blocks.length > 0 ? (
              <ul className="space-y-1 text-[11px] text-slate-300">
                {blocks.map((f) => (
                  <li key={f.id} className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                    <span className="line-clamp-1">{f.name}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[11px] text-slate-500 italic">No downstream blockers</p>
            )}
          </div>
        </div>
      )}

      {/* Pan-Zoom Canvas */}
      <TransformWrapper
        initialScale={0.85}
        minScale={0.4}
        maxScale={2.0}
        centerOnInit
        limitToBounds={false}
      >
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            {/* Zoom Controls */}
            <div className="absolute bottom-4 right-4 z-20 flex items-center gap-1.5 rounded-xl bg-slate-900/80 p-1.5 text-white border border-slate-800 backdrop-blur-md shadow-lg">
              <button
                onClick={() => zoomIn()}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => zoomOut()}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={() => resetTransform()}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white"
                title="Reset View"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <TransformComponent
              wrapperClass="!w-full !h-[600px] cursor-grab active:cursor-grabbing bg-radial from-slate-900 to-slate-950"
              contentClass="!w-[1400px] !h-[700px] relative"
            >
              {/* SVG Connectors */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
                <defs>
                  <marker id="arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                    <polygon points="0 0, 8 3, 0 6" fill="#6366f1" />
                  </marker>
                  <marker id="arrow-hi" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                    <polygon points="0 0, 8 3, 0 6" fill="#a855f7" />
                  </marker>
                </defs>

                {edges.map((edge) => {
                  const startX = edge.from.x + 240;
                  const startY = edge.from.y + 35;
                  const endX = edge.to.x;
                  const endY = edge.to.y + 35;

                  const isHighlighted =
                    selectedNodeId === edge.from.id || selectedNodeId === edge.to.id;

                  return (
                    <path
                      key={edge.id}
                      d={`M ${startX} ${startY} C ${startX + 40} ${startY}, ${endX - 40} ${endY}, ${endX} ${endY}`}
                      fill="none"
                      stroke={isHighlighted ? '#a855f7' : '#334155'}
                      strokeWidth={isHighlighted ? 3 : 1.5}
                      strokeDasharray={isHighlighted ? 'none' : '4 4'}
                      markerEnd={isHighlighted ? 'url(#arrow-hi)' : 'url(#arrow)'}
                    />
                  );
                })}
              </svg>

              {/* Node Cards */}
              {layoutNodes.map((node) => {
                const isSelected = selectedNodeId === node.id;
                const isPrereq = blockedBy.some((f) => f.id === node.id);
                const isDownstream = blocks.some((f) => f.id === node.id);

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
                    className={`rounded-2xl border p-4 bg-white shadow-xl cursor-pointer transition-all duration-200 z-10 ${
                      isSelected
                        ? 'border-indigo-600 ring-4 ring-indigo-400/50'
                        : isPrereq
                        ? 'border-amber-500 ring-2 ring-amber-300'
                        : isDownstream
                        ? 'border-purple-500 ring-2 ring-purple-300'
                        : 'border-slate-200 hover:border-indigo-400'
                    }`}
                  >
                    <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{node.name}</h4>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10px] mt-2">
                      <span className="font-bold text-indigo-600">Q{node.tier} Delivery</span>
                      <span className="font-semibold text-slate-500">{node.effort} pts</span>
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
