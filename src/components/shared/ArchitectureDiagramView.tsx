import { useEffect, useId, useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Layers, X } from 'lucide-react';
import type { ArchitectureDiagram, DiagramEdge, DiagramNode } from '../../shared/suiteTypes';

export interface ArchitectureDiagramViewProps {
  diagram: ArchitectureDiagram;
}

const VIEWBOX_WIDTH = 760;
const VIEWBOX_HEIGHT = 360;
const NODE_WIDTH = 136;
const NODE_HEIGHT = 54;
const VIEWBOX_PADDING = 12;

type NodeKind = DiagramNode['kind'];

interface KindStyle {
  label: string;
  fill: string;
  stroke: string;
  text: string;
  subtext: string;
  dot: string;
  badgeClass: string;
}

const KIND_STYLES: Record<NodeKind, KindStyle> = {
  client: {
    label: 'Client',
    fill: '#f8fafc',
    stroke: '#64748b',
    text: '#0f172a',
    subtext: '#475569',
    dot: '#64748b',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
  },
  gateway: {
    label: 'Gateway',
    fill: '#eff6ff',
    stroke: '#1d4ed8',
    text: '#0f172a',
    subtext: '#1e40af',
    dot: '#1d4ed8',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  service: {
    label: 'Service',
    fill: '#f0f9ff',
    stroke: '#0284c7',
    text: '#0f172a',
    subtext: '#0369a1',
    dot: '#0284c7',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  database: {
    label: 'Database',
    fill: '#ecfdf5',
    stroke: '#059669',
    text: '#0f172a',
    subtext: '#047857',
    dot: '#059669',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  cache: {
    label: 'Cache',
    fill: '#fffbeb',
    stroke: '#d97706',
    text: '#0f172a',
    subtext: '#b45309',
    dot: '#d97706',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  queue: {
    label: 'Queue',
    fill: '#fff7ed',
    stroke: '#ea580c',
    text: '#0f172a',
    subtext: '#c2410c',
    dot: '#ea580c',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
  },
  cdn: {
    label: 'CDN',
    fill: '#f0fdfa',
    stroke: '#0d9488',
    text: '#0f172a',
    subtext: '#0f766e',
    dot: '#0d9488',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
  },
};

const KIND_ORDER: NodeKind[] = [
  'client',
  'cdn',
  'gateway',
  'service',
  'cache',
  'queue',
  'database',
];

interface PositionedNode {
  node: DiagramNode;
  rectX: number;
  rectY: number;
  cx: number;
  cy: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function truncateText(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  return `${text.slice(0, maxChars - 1)}...`;
}

function computeEdgeGeometry(
  source: PositionedNode,
  target: PositionedNode,
  hasReverseEdge: boolean,
) {
  const dx = target.cx - source.cx;
  const dy = target.cy - source.cy;
  const dist = Math.hypot(dx, dy);

  if (dist < 1) {
    return {
      pathD: '',
      labelX: source.cx,
      labelY: source.cy,
    };
  }

  const hw = NODE_WIDTH / 2;
  const hh = NODE_HEIGHT / 2;

  const tx = dx !== 0 ? hw / Math.abs(dx) : Number.POSITIVE_INFINITY;
  const ty = dy !== 0 ? hh / Math.abs(dy) : Number.POSITIVE_INFINITY;
  const tBoundary = Math.min(tx, ty);

  const ux = dx / dist;
  const uy = dy / dist;

  const startX = source.cx + dx * tBoundary + ux * 2;
  const startY = source.cy + dy * tBoundary + uy * 2;
  const endX = target.cx - dx * tBoundary - ux * 5;
  const endY = target.cy - dy * tBoundary - uy * 5;

  const midX = (startX + endX) / 2;
  const midY = (startY + endY) / 2;

  if (hasReverseEdge) {
    const perpX = -uy;
    const perpY = ux;
    const curveOffset = 18;
    const ctrlX = midX + perpX * curveOffset;
    const ctrlY = midY + perpY * curveOffset;
    const labelX = 0.25 * startX + 0.5 * ctrlX + 0.25 * endX;
    const labelY = 0.25 * startY + 0.5 * ctrlY + 0.25 * endY;

    return {
      pathD: `M ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`,
      labelX,
      labelY,
    };
  }

  return {
    pathD: `M ${startX.toFixed(1)} ${startY.toFixed(1)} L ${endX.toFixed(1)} ${endY.toFixed(1)}`,
    labelX: midX,
    labelY: midY,
  };
}

export function ArchitectureDiagramView({ diagram }: ArchitectureDiagramViewProps) {
  const uid = useId().replace(/:/g, '');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedNodeId(null);
  }, [diagram]);

  const positionedNodes = useMemo<PositionedNode[]>(() => {
    const maxX = VIEWBOX_WIDTH - NODE_WIDTH - VIEWBOX_PADDING;
    const maxY = VIEWBOX_HEIGHT - NODE_HEIGHT - VIEWBOX_PADDING;

    return diagram.nodes.map((node) => {
      const rectX = clamp(node.x, VIEWBOX_PADDING, maxX);
      const rectY = clamp(node.y, VIEWBOX_PADDING, maxY);
      return {
        node,
        rectX,
        rectY,
        cx: rectX + NODE_WIDTH / 2,
        cy: rectY + NODE_HEIGHT / 2,
      };
    });
  }, [diagram.nodes]);

  const nodeMap = useMemo(() => {
    const map = new Map<string, PositionedNode>();
    for (const item of positionedNodes) {
      map.set(item.node.id, item);
    }
    return map;
  }, [positionedNodes]);

  const presentKinds = useMemo<NodeKind[]>(() => {
    const set = new Set<NodeKind>();
    for (const node of diagram.nodes) {
      set.add(node.kind);
    }
    return KIND_ORDER.filter((k) => set.has(k));
  }, [diagram.nodes]);

  const edgeLookup = useMemo(() => {
    const pairs = new Set<string>();
    for (const edge of diagram.edges) {
      pairs.add(`${edge.from}->${edge.to}`);
    }
    return pairs;
  }, [diagram.edges]);

  const selectedNode = selectedNodeId ? nodeMap.get(selectedNodeId)?.node ?? null : null;

  const { inboundEdges, outboundEdges } = useMemo<{
    inboundEdges: DiagramEdge[];
    outboundEdges: DiagramEdge[];
  }>(() => {
    if (!selectedNodeId) {
      return { inboundEdges: [], outboundEdges: [] };
    }
    return {
      inboundEdges: diagram.edges.filter((edge) => edge.to === selectedNodeId),
      outboundEdges: diagram.edges.filter((edge) => edge.from === selectedNodeId),
    };
  }, [diagram.edges, selectedNodeId]);

  const arrowDefaultId = `af-arrow-${uid}`;
  const arrowActiveId = `af-arrow-active-${uid}`;

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs">
      {/* Header bar */}
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Layers className="w-4 h-4 text-blue-700 shrink-0" />
          <h3 className="text-sm font-semibold text-slate-900 truncate">
            {diagram.title}
          </h3>
        </div>

        {/* Node type legend */}
        <div className="flex flex-wrap items-center gap-2" aria-label="Node types legend">
          {presentKinds.map((kind) => {
            const style = KIND_STYLES[kind];
            return (
              <span
                key={kind}
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-medium text-slate-600"
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: style.dot }}
                />
                {style.label}
              </span>
            );
          })}
        </div>
      </div>

      {/* Interactive SVG canvas */}
      <div className="p-3 bg-white">
        <svg
          viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
          className="w-full h-auto block select-none rounded-md bg-slate-50/50 border border-slate-100"
          role="img"
          aria-label={diagram.title}
          onClick={() => setSelectedNodeId(null)}
        >
          <defs>
            <marker
              id={arrowDefaultId}
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#64748b" />
            </marker>
            <marker
              id={arrowActiveId}
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#1d4ed8" />
            </marker>
          </defs>

          {/* Subtle dot grid background */}
          <pattern
            id={`af-grid-${uid}`}
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r="0.8" fill="#cbd5e1" opacity="0.6" />
          </pattern>
          <rect
            x="0"
            y="0"
            width={VIEWBOX_WIDTH}
            height={VIEWBOX_HEIGHT}
            fill={`url(#af-grid-${uid})`}
          />

          {/* Edges */}
          <g>
            {diagram.edges.map((edge, idx) => {
              const source = nodeMap.get(edge.from);
              const target = nodeMap.get(edge.to);
              if (!source || !target) return null;

              const hasReverse = edgeLookup.has(`${edge.to}->${edge.from}`);
              const { pathD, labelX, labelY } = computeEdgeGeometry(
                source,
                target,
                hasReverse,
              );
              if (!pathD) return null;

              const isConnected =
                selectedNodeId !== null &&
                (edge.from === selectedNodeId || edge.to === selectedNodeId);
              const isDimmed = selectedNodeId !== null && !isConnected;
              const edgeLabel = edge.label?.trim();
              const labelText = edgeLabel ? truncateText(edgeLabel, 22) : '';
              const pillWidth = labelText ? Math.max(42, labelText.length * 5.8 + 14) : 0;

              return (
                <g
                  key={`${edge.from}-${edge.to}-${idx}`}
                  opacity={isDimmed ? 0.35 : 1}
                  className="transition-opacity duration-150"
                >
                  <path
                    d={pathD}
                    fill="none"
                    stroke={isConnected ? '#1d4ed8' : '#64748b'}
                    strokeWidth={isConnected ? 2 : 1.5}
                    markerEnd={`url(#${isConnected ? arrowActiveId : arrowDefaultId})`}
                  />

                  {labelText && (
                    <g transform={`translate(${labelX.toFixed(1)}, ${labelY.toFixed(1)})`}>
                      <rect
                        x={-pillWidth / 2}
                        y={-9.5}
                        width={pillWidth}
                        height={19}
                        rx={4}
                        fill="#ffffff"
                        stroke={isConnected ? '#93c5fd' : '#e2e8f0'}
                        strokeWidth={1}
                      />
                      <text
                        x={0}
                        y={0.5}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="10"
                        fontWeight={isConnected ? 600 : 500}
                        fill={isConnected ? '#1e40af' : '#475569'}
                      >
                        {labelText}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>

          {/* Nodes */}
          <g>
            {positionedNodes.map(({ node, rectX, rectY }) => {
              const style = KIND_STYLES[node.kind];
              const isSelected = selectedNodeId === node.id;
              const isNeighbor =
                selectedNodeId !== null &&
                !isSelected &&
                diagram.edges.some(
                  (e) =>
                    (e.from === selectedNodeId && e.to === node.id) ||
                    (e.to === selectedNodeId && e.from === node.id),
                );
              const isDimmed = selectedNodeId !== null && !isSelected && !isNeighbor;

              const displayLabel = truncateText(node.label, 19);
              const displaySublabel = node.sublabel
                ? truncateText(node.sublabel, 22)
                : '';

              return (
                <g
                  key={node.id}
                  transform={`translate(${rectX}, ${rectY})`}
                  opacity={isDimmed ? 0.55 : 1}
                  className="cursor-pointer transition-opacity duration-150"
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-label={`${node.label} (${style.label})`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedNodeId((prev) => (prev === node.id ? null : node.id));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedNodeId((prev) => (prev === node.id ? null : node.id));
                    }
                  }}
                >
                  <title>
                    {node.label}
                    {node.sublabel ? ` (${node.sublabel})` : ''} - {style.label}
                  </title>

                  {isSelected && (
                    <rect
                      x={-3}
                      y={-3}
                      width={NODE_WIDTH + 6}
                      height={NODE_HEIGHT + 6}
                      rx={10}
                      fill="none"
                      stroke="#1d4ed8"
                      strokeWidth={2}
                      opacity={0.35}
                    />
                  )}

                  <rect
                    x={0}
                    y={0}
                    width={NODE_WIDTH}
                    height={NODE_HEIGHT}
                    rx={8}
                    fill={style.fill}
                    stroke={isSelected ? '#1d4ed8' : style.stroke}
                    strokeWidth={isSelected ? 2 : 1.4}
                  />

                  {/* Left kind accent bar */}
                  <rect
                    x={0}
                    y={8}
                    width={3.5}
                    height={NODE_HEIGHT - 16}
                    rx={1.75}
                    fill={isSelected ? '#1d4ed8' : style.stroke}
                  />

                  <text
                    x={NODE_WIDTH / 2 + 1}
                    y={displaySublabel ? 22 : 28}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="11.5"
                    fontWeight={600}
                    fill={style.text}
                  >
                    {displayLabel}
                  </text>

                  {displaySublabel && (
                    <text
                      x={NODE_WIDTH / 2 + 1}
                      y={38}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="9.5"
                      fontWeight={500}
                      fill={style.subtext}
                    >
                      {displaySublabel}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Compact inspector footer */}
      <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 text-xs">
        {selectedNode ? (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[11px] font-semibold uppercase tracking-wide ${KIND_STYLES[selectedNode.kind].badgeClass}`}
                >
                  {KIND_STYLES[selectedNode.kind].label}
                </span>
                <span className="font-semibold text-slate-900 text-sm">
                  {selectedNode.label}
                </span>
                {selectedNode.sublabel && (
                  <span className="text-slate-600">
                    ({selectedNode.sublabel})
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedNodeId(null)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors"
                aria-label="Clear selected node"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <div className="bg-white border border-slate-200 rounded-md p-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-1.5">
                  <ArrowDownLeft className="w-3.5 h-3.5 text-slate-500" />
                  <span>Inbound ({inboundEdges.length})</span>
                </div>
                {inboundEdges.length === 0 ? (
                  <p className="text-slate-500">No inbound connections.</p>
                ) : (
                  <ul className="space-y-1">
                    {inboundEdges.map((edge, idx) => {
                      const fromNode = nodeMap.get(edge.from)?.node;
                      return (
                        <li
                          key={`in-${edge.from}-${idx}`}
                          className="flex flex-wrap items-center gap-1.5 text-slate-700"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedNodeId(edge.from)}
                            className="font-medium text-blue-700 hover:underline"
                          >
                            {fromNode?.label ?? edge.from}
                          </button>
                          {edge.label && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px]">
                              {edge.label}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-md p-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
                  <span>Outbound ({outboundEdges.length})</span>
                </div>
                {outboundEdges.length === 0 ? (
                  <p className="text-slate-500">No outbound connections.</p>
                ) : (
                  <ul className="space-y-1">
                    {outboundEdges.map((edge, idx) => {
                      const toNode = nodeMap.get(edge.to)?.node;
                      return (
                        <li
                          key={`out-${edge.to}-${idx}`}
                          className="flex flex-wrap items-center gap-1.5 text-slate-700"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedNodeId(edge.to)}
                            className="font-medium text-blue-700 hover:underline"
                          >
                            {toNode?.label ?? edge.to}
                          </button>
                          {edge.label && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px]">
                              {edge.label}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-slate-500">
            Click any component node in the diagram to inspect its role and inbound/outbound connections.
          </p>
        )}
      </div>
    </div>
  );
}

export default ArchitectureDiagramView;
