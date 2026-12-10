import { useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import dagre from '@dagrejs/dagre';
import {
    Background,
    BaseEdge,
    Controls,
    getBezierPath,
    Handle,
    MarkerType,
    MiniMap,
    Position,
    ReactFlow,
    ReactFlowProvider,
    useEdgesState,
    useNodesState,
    useReactFlow
} from '@xyflow/react';
import type { Edge, EdgeProps, Node, NodeProps } from '@xyflow/react';
import { Download, Expand, Minimize2, RotateCcw, Sparkles } from 'lucide-react';

import type { ResponseSection } from './AIVisualizationData';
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

function makeGraph(sections: ResponseSection[], mode: 'flow' | 'mind', direction: 'TB' | 'LR') {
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
    graph.setGraph({
        rankdir: direction,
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

function downloadDiagram(nodes: VisualNode[], edges: VisualEdge[]) {
    const exportData = {
        format: 'GradLaunch visual diagram',
        version: 1,
        nodes: nodes.map(({ id, position, data }) => ({
            id,
            position,
            label: data.label,
            description: data.description
        })),
        edges: edges.map(({ id, source, target }) => ({ id, source, target }))
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'gradlaunch-diagram.json';
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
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
    const [direction, setDirection] = useState<'TB' | 'LR'>('TB');
    const [fullscreen, setFullscreen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const layout = useMemo(() => makeGraph(sections, mode, direction), [direction, mode, sections]);
    const [nodes, setNodes, onNodesChange] = useNodesState<VisualNode>(layout?.nodes ?? []);
    const [edges, setEdges, onEdgesChange] = useEdgesState<VisualEdge>(layout?.edges ?? []);
    const { fitView, setNodes: updateNodes } = useReactFlow();

    useEffect(() => {
        if (!layout) return;
        setNodes(layout.nodes);
        setEdges(layout.edges);
        const frame = window.requestAnimationFrame(() => { void fitView({ padding: 0.18, duration: 450 }); });
        return () => window.cancelAnimationFrame(frame);
    }, [fitView, layout, setEdges, setNodes]);

    useEffect(() => {
        const onFullscreenChange = () => setFullscreen(document.fullscreenElement === containerRef.current);
        document.addEventListener('fullscreenchange', onFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
    }, []);

    if (!layout) return <GraphFallback />;

    const toggleNode = (nodeId: string) => {
        updateNodes(current => current.map(node => node.id === nodeId
            ? { ...node, data: { ...node.data, expanded: !node.data.expanded } }
            : node
        ));
    };

    function toggleFullscreen(event: MouseEvent<HTMLButtonElement>) {
        event.stopPropagation();
        if (document.fullscreenElement) void document.exitFullscreen();
        else void containerRef.current?.requestFullscreen();
    }

    return (
        <div className={`visual-graph-shell visual-graph-${mode}${fullscreen ? ' is-fullscreen' : ''}`} ref={containerRef}>
            <svg className="visual-defs" aria-hidden="true">
                <defs>
                    <linearGradient id="visual-edge-gradient">
                        <stop offset="0%" stopColor="#9b7cf6" />
                        <stop offset="100%" stopColor="#6ce8e7" />
                    </linearGradient>
                </defs>
            </svg>
            <div className="visual-graph-toolbar">
                <span>{mode === 'mind' ? 'STRUCTURE FROM RESPONSE' : 'SOURCE-ORDERED RELATIONSHIPS'}</span>
                <label>
                    Layout
                    <select value={direction} onChange={event => setDirection(event.target.value as 'TB' | 'LR')} aria-label="Diagram layout direction">
                        <option value="TB">Vertical</option>
                        <option value="LR">Horizontal</option>
                    </select>
                </label>
                <button type="button" onClick={() => void fitView({ padding: 0.18, duration: 450 })} title="Fit view"><Expand size={14} /> Fit</button>
                <button type="button" onClick={() => {
                    if (layout) setNodes(layout.nodes.map(node => ({ ...node, data: { ...node.data, expanded: false } })));
                    void fitView({ padding: 0.18, duration: 450 });
                }} title="Reset layout"><RotateCcw size={14} /> Reset</button>
                <button type="button" onClick={() => downloadDiagram(nodes, edges)} title="Export diagram data"><Download size={14} /> Export</button>
                <button type="button" onClick={toggleFullscreen} title={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}>
                    {fullscreen ? <Minimize2 size={14} /> : <Expand size={14} />}
                    {fullscreen ? 'Exit' : 'Full screen'}
                </button>
            </div>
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
                    <Controls showInteractive={false} />
                </ReactFlow>
            </div>
        </div>
    );
}

export default function AIVisualizationGraph({
    sections,
    mode
}: {
    sections: ResponseSection[];
    mode: 'flow' | 'mind';
}) {
    return (
        <ReactFlowProvider>
            <InteractiveGraph sections={sections} mode={mode} />
        </ReactFlowProvider>
    );
}
