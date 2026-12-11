import { useEffect, useMemo, useRef, useState } from 'react';
import dagre from '@dagrejs/dagre';
import {
    Background,
    BaseEdge,
    getBezierPath,
    Handle,
    MarkerType,
    MiniMap,
    Position,
    ReactFlow,
    ReactFlowProvider,
    useEdgesState,
    useNodesState,
    useReactFlow,
    useViewport
} from '@xyflow/react';
import type { Edge, EdgeProps, Node, NodeProps } from '@xyflow/react';
import { Sparkles } from 'lucide-react';

import type { ResponseSection } from './AIVisualizationData';
import DiagramNavigation from './DiagramNavigation';
import type { DiagramDirection } from './DiagramNavigation';
import '@xyflow/react/dist/style.css';

type VisualNodeData = {
    label: string;
    description: string;
    tone: string;
    expanded: boolean;
    onToggle: (id: string) => void;
};

type VisualNode = Node<VisualNodeData>;
type VisualEdge = Edge;

function GlassNode({ id, data }: NodeProps<VisualNode>) {
    return (
        <>
            <Handle type="target" position={Position.Top} />
            <button
                className={`visual-node visual-node-${data.tone}${data.expanded ? ' is-expanded' : ''}`}
                type="button"
                onClick={() => data.onToggle(id)}
                aria-expanded={data.expanded}
                title="Expand or collapse details"
            >
                <span className="visual-node-kicker"><Sparkles size={11} /> RESPONSE NODE</span>
                <strong>{data.label}</strong>
                {data.expanded && <span className="visual-node-description">{data.description || 'No additional detail in the response.'}</span>}
                <span className="visual-node-hint">{data.expanded ? 'Click to collapse' : 'Click to explore'}</span>
            </button>
            <Handle type="source" position={Position.Bottom} />
        </>
    );
}

function GlowEdge({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, markerEnd, style }: EdgeProps<VisualEdge>) {
    const [path] = getBezierPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition
    });

    return <BaseEdge id={id} path={path} markerEnd={markerEnd} style={style} />;
}

const nodeTypes = { glass: GlassNode };
const edgeTypes = { glow: GlowEdge };
const toneNames = ['violet', 'cyan', 'blue', 'pink', 'amber', 'teal'];

function makeGraph(sections: ResponseSection[], mode: 'flow' | 'mind', direction: DiagramDirection) {
    const listItems = sections.flatMap((section, index) => {
        const items = [...section.body.matchAll(/^\s*(?:[-*+]|\d+[.)])\s+(.+)$/gm)]
            .map(match => match[1].replace(/[`*_~]/g, '').trim())
            .filter(item => item.length > 0);
        return items.map((item, itemIndex) => ({
            id: `item-${index}-${itemIndex}`,
            parentId: `section-${index}`,
            label: item.length > 76 ? `${item.slice(0, 73)}…` : item,
            description: item,
            tone: toneNames[index % toneNames.length]
        }));
    });
    if (sections.length < 2 && listItems.length < 2) return null;

    const rootId = 'response-root';
    const graph = new dagre.graphlib.Graph();
    graph.setDefaultEdgeLabel(() => ({}));
    const dagreDirection = direction === 'TD' ? 'TB' : direction;
    graph.setGraph({
        rankdir: dagreDirection,
        nodesep: mode === 'mind' ? 45 : 35,
        ranksep: mode === 'mind' ? 75 : 65,
        marginx: 40,
        marginy: 40
    });

    const nodesData = [
        { id: rootId, label: sections[0]?.title || 'AI response', description: sections[0]?.body ?? '', tone: 'root' },
        ...sections.slice(1).map((section, index) => ({
            id: `section-${index + 1}`,
            label: section.title,
            description: section.body,
            tone: toneNames[index % toneNames.length]
        })),
        ...listItems
    ];

    nodesData.forEach(node => graph.setNode(node.id, { width: 250, height: 110 }));
    sections.slice(1).forEach((_, index) => graph.setEdge(rootId, `section-${index + 1}`));
    sections.forEach((_, sectionIndex) => {
        const parentId = sectionIndex === 0 ? rootId : `section-${sectionIndex}`;
        listItems
            .filter(item => item.parentId === `section-${sectionIndex}`)
            .forEach(item => graph.setEdge(parentId, item.id));
    });
    dagre.layout(graph);

    const nodes: VisualNode[] = nodesData.map(node => {
        const position = graph.node(node.id);
        return {
            id: node.id,
            type: 'glass',
            position: { x: position.x - 125, y: position.y - 55 },
            data: { ...node, expanded: false, onToggle: () => undefined }
        };
    });
    const edges: VisualEdge[] = graph.edges().map((edge, index) => ({
        id: `edge-${index}`,
        source: edge.v,
        target: edge.w,
        type: 'glow',
        animated: true,
        markerEnd: { type: MarkerType.ArrowClosed, color: '#78dfea' },
        style: { stroke: 'url(#visual-edge-gradient)', strokeWidth: 2 }
    }));

    return { nodes, edges };
}

function GraphFallback() {
    return (
        <div className="visual-fallback" role="status">
            <Sparkles size={18} />
            <p>This response does not contain enough explicit structure for a reliable diagram. Switch to Detailed text to read the complete original response.</p>
        </div>
    );
}

function InteractiveGraph({
    sections,
    mode
}: {
    sections: ResponseSection[];
    mode: 'flow' | 'mind';
}) {
    const [direction, setDirection] = useState<DiagramDirection>('TD');
    const containerRef = useRef<HTMLDivElement>(null);
    const layout = useMemo(() => makeGraph(sections, mode, direction), [direction, mode, sections]);
    const [nodes, setNodes, onNodesChange] = useNodesState<VisualNode>(layout?.nodes ?? []);
    const [edges, setEdges, onEdgesChange] = useEdgesState<VisualEdge>(layout?.edges ?? []);
    const { fitView, setNodes: updateNodes, getViewport, setViewport, zoomIn, zoomOut } = useReactFlow();
    const viewport = useViewport();

    function escapeXml(value: string) {
        return value.replace(/[&<>"']/g, character => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&apos;'
        })[character] ?? character);
    }

    function createExportSvg() {
        const minX = Math.min(...nodes.map(node => node.position.x));
        const minY = Math.min(...nodes.map(node => node.position.y));
        const maxX = Math.max(...nodes.map(node => node.position.x + 250));
        const maxY = Math.max(...nodes.map(node => node.position.y + 110));
        const width = Math.max(400, maxX - minX + 80);
        const height = Math.max(300, maxY - minY + 80);
        const offsetX = 40 - minX;
        const offsetY = 40 - minY;
        const nodeMarkup = nodes.map(node => {
            const x = node.position.x + offsetX;
            const y = node.position.y + offsetY;
            const label = escapeXml(node.data.label);
            return `<g><rect x="${x}" y="${y}" width="250" height="110" rx="18" fill="#11182f" stroke="#745fd1" stroke-width="2"/><text x="${x + 125}" y="${y + 52}" fill="#e7edff" font-family="Arial,sans-serif" font-size="14" text-anchor="middle">${label}</text></g>`;
        }).join('');
        const nodeById = new Map(nodes.map(node => [node.id, node]));
        const edgeMarkup = edges.map(edge => {
            const source = nodeById.get(edge.source);
            const target = nodeById.get(edge.target);
            if (!source || !target) return '';
            const x1 = source.position.x + offsetX + 125;
            const y1 = source.position.y + offsetY + 110;
            const x2 = target.position.x + offsetX + 125;
            const y2 = target.position.y + offsetY;
            return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#67d8df" stroke-width="3"/>`;
        }).join('');
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="#080c1a"/>${edgeMarkup}${nodeMarkup}</svg>`;
    }

    function downloadBlob(blob: Blob, filename: string) {
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = filename;
        anchor.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function downloadSvg() {
        downloadBlob(new Blob([createExportSvg()], { type: 'image/svg+xml;charset=utf-8' }), 'gradlaunch-response-graph.svg');
    }

    function downloadPng() {
        const svgUrl = URL.createObjectURL(new Blob([createExportSvg()], { type: 'image/svg+xml;charset=utf-8' }));
        const image = new Image();
        image.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1200, image.naturalWidth * 2);
            canvas.height = Math.max(800, image.naturalHeight * 2);
            const context = canvas.getContext('2d');
            if (!context) {
                URL.revokeObjectURL(svgUrl);
                return;
            }
            context.fillStyle = '#080c1a';
            context.fillRect(0, 0, canvas.width, canvas.height);
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            canvas.toBlob(blob => {
                if (blob) downloadBlob(blob, 'gradlaunch-response-graph.png');
            }, 'image/png');
            URL.revokeObjectURL(svgUrl);
        };
        image.src = svgUrl;
    }

    useEffect(() => {
        if (!layout) return;
        setNodes(layout.nodes);
        setEdges(layout.edges);
        const frame = window.requestAnimationFrame(() => { void fitView({ padding: 0.18, duration: 450 }); });
        return () => window.cancelAnimationFrame(frame);
    }, [fitView, layout, setEdges, setNodes]);

    if (!layout) return <GraphFallback />;

    const toggleNode = (nodeId: string) => {
        updateNodes(current => current.map(node => node.id === nodeId
            ? { ...node, data: { ...node.data, expanded: !node.data.expanded } }
            : node
        ));
    };

    return (
        <DiagramNavigation
            containerRef={containerRef}
            className={`visual-graph-shell visual-graph-${mode}`}
            title={mode === 'mind' ? 'STRUCTURE FROM RESPONSE' : 'SOURCE-ORDERED RELATIONSHIPS'}
            directions={mode === 'flow' ? ['TD', 'BT', 'LR', 'RL'] : undefined}
            direction={direction}
            onDirectionChange={setDirection}
            zoomPercent={viewport.zoom * 100}
            onMove={(x, y) => {
                const current = getViewport();
                void setViewport({ ...current, x: current.x + x, y: current.y + y }, { duration: 180 });
            }}
            onZoomIn={() => void zoomIn({ duration: 180 })}
            onZoomOut={() => void zoomOut({ duration: 180 })}
            onReset={() => {
                if (layout) setNodes(layout.nodes.map(node => ({ ...node, data: { ...node.data, expanded: false } })));
                void fitView({ padding: 0.18, duration: 450 });
            }}
            onFit={() => void fitView({ padding: 0.18, duration: 450 })}
            onDownloadPng={downloadPng}
            onDownloadSvg={downloadSvg}
        >
            <svg className="visual-defs" aria-hidden="true">
                <defs>
                    <linearGradient id="visual-edge-gradient">
                        <stop offset="0%" stopColor="#9b7cf6" />
                        <stop offset="100%" stopColor="#6ce8e7" />
                    </linearGradient>
                </defs>
            </svg>
            <div className="visual-flow-canvas">
                <ReactFlow
                    nodes={nodes.map(node => ({
                        ...node,
                        data: { ...node.data, onToggle: toggleNode }
                    }))}
                    edges={edges}
                    nodeTypes={nodeTypes}
                    edgeTypes={edgeTypes}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    fitView
                    panOnDrag
                    panOnScroll={false}
                    zoomOnScroll
                    zoomOnPinch
                    minZoom={0.2}
                    maxZoom={1.8}
                    proOptions={{ hideAttribution: true }}
                >
                    <Background color="rgba(151, 165, 211, .13)" gap={24} size={1} />
                    <MiniMap
                        nodeColor={node => node.data.tone === 'root' ? '#9b7cf6' : '#54cbd0'}
                        maskColor="rgba(5, 9, 24, .72)"
                        pannable
                        zoomable
                    />
                </ReactFlow>
            </div>
        </DiagramNavigation>
    );
}

export default function AIVisualizationGraph({
    sections,
    mode
}: {
    sections: ResponseSection[];
    mode: 'flow' | 'mind';
}) {
    const visibleSections = import.meta.env.DEV &&
        new URLSearchParams(window.location.search).get('sampleGraph') === '1'
            ? [
                { title: 'Explore', body: '- Discover interests\n- Research roles', level: 1 },
                { title: 'Build', body: '- Learn core skills\n- Complete projects', level: 2 },
                { title: 'Launch', body: '- Prepare applications\n- Practice interviews', level: 2 }
            ]
            : sections;
    return (
        <ReactFlowProvider>
            <InteractiveGraph sections={visibleSections} mode={mode} />
        </ReactFlowProvider>
    );
}
