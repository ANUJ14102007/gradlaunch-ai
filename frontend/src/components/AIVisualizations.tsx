import { lazy, Suspense, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { ComponentProps, PointerEvent as ReactPointerEvent, WheelEvent as ReactWheelEvent } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { Sparkles } from 'lucide-react';
import DiagramNavigation from './DiagramNavigation';
import type { DiagramDirection } from './DiagramNavigation';

import {
    splitResponseSections,
    visualizationModes
} from './AIVisualizationData';
import type { ResponseSection, VisualizationMode } from './AIVisualizationData';

const LazyResponseGraph = lazy(() => import('./AIVisualizationGraph'));
const LazyResponseDashboard = lazy(() => import('./AIResponseDashboard'));

function findFlowchartLabelEnd(line: string, start: number): number {
    const closingFor: Record<string, string> = {
        '[': ']',
        '(': ')',
        '{': '}'
    };
    const firstClosing = closingFor[line[start]];
    if (!firstClosing) return -1;

    const stack = [firstClosing];
    let quoted = false;
    let escaped = false;

    for (let index = start + 1; index < line.length; index += 1) {
        const character = line[index];
        if (quoted) {
            if (character === '"' && !escaped) quoted = false;
            escaped = character === '\\' && !escaped;
            if (character !== '\\') escaped = false;
            continue;
        }
        if (character === '"') {
            quoted = true;
        } else if (closingFor[character]) {
            stack.push(closingFor[character]);
        } else if (character === stack[stack.length - 1]) {
            stack.pop();
            if (stack.length === 0) return index;
        }
    }

    return -1;
}

function quoteFlowchartNodeLabels(source: string): string {
    if (!/^\s*(?:flowchart|graph)\b/m.test(source)) return source;

    return source.split('\n').map(line => {
        if (/^\s*%%/.test(line)) return line;

        let output = '';
        let index = 0;
        while (index < line.length) {
            if (line.startsWith('%%', index)) {
                output += line.slice(index);
                break;
            }

            const nodeId = /^[A-Za-z_][\w.-]*/.exec(line.slice(index));
            if (!nodeId) {
                output += line[index];
                index += 1;
                continue;
            }

            let labelStart = index + nodeId[0].length;
            while (/\s/.test(line[labelStart] ?? '')) labelStart += 1;

            const opener = line[labelStart];
            if (!['[', '(', '{'].includes(opener) || line[labelStart + 1] === opener) {
                output += line.slice(index, labelStart);
                index = labelStart;
                continue;
            }

            const labelEnd = findFlowchartLabelEnd(line, labelStart);
            if (labelEnd < 0) {
                output += line.slice(index);
                break;
            }

            const label = line.slice(labelStart + 1, labelEnd);
            const alreadyQuoted = label.startsWith('"') && label.endsWith('"');
            output += alreadyQuoted
                ? line.slice(index, labelEnd + 1)
                : `${line.slice(index, labelStart + 1)}"${label.replace(/"/g, '&quot;')}"${line[labelEnd]}`;
            index = labelEnd + 1;
        }

        return output;
    }).join('\n');
}

function cleanupMermaidElements(id: string, container?: HTMLElement | null) {
    for (const elementId of [id, `d${id}`, `i${id}`]) {
        const element = document.getElementById(elementId);
        if (element && !container?.contains(element)) element.remove();
    }
}

function MermaidBlock({ source }: { source: string }) {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
    const diagramId = `gradlaunch-${generatedId}`;
    const diagramRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [renderState, setRenderState] = useState({ source: '', error: '' });
    const [direction, setDirection] = useState<DiagramDirection>('TD');
    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const pointers = useRef(new Map<number, { x: number; y: number }>());
    const pinchDistance = useRef<number | null>(null);
    const panStart = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
    const compatibleDirection = /^\s*(?:flowchart|graph)\b/m.test(source);
    const directedSource = compatibleDirection
        ? source.replace(/^(\s*(?:flowchart|graph)\b)(?:\s+(?:TD|TB|BT|LR|RL)\b)?/i, `$1 ${direction}`)
        : source;
    const error = source.length > 12000
        ? 'Diagram is too large to render. The original source is shown below.'
        : renderState.source === directedSource
            ? renderState.error
            : '';

    useEffect(() => {
        let cancelled = false;
        const diagramContainer = diagramRef.current;
        if (source.length > 12000) return () => { cancelled = true; };

        void import('mermaid')
            .then(({ default: mermaid }) => {
                mermaid.initialize({
                    startOnLoad: false,
                    securityLevel: 'strict',
                    suppressErrorRendering: true,
                    theme: 'dark',
                    flowchart: { htmlLabels: false }
                });
                const safeSource = quoteFlowchartNodeLabels(directedSource);
                return mermaid.parse(safeSource, { suppressErrors: true })
                    .then(parsed => {
                        if (!parsed) throw new Error('Invalid Mermaid syntax.');
                        return mermaid.render(diagramId, safeSource);
                    });
            })
            .then(({ svg }) => {
                if (!cancelled && diagramRef.current) {
                    const svgDocument = new DOMParser().parseFromString(svg, 'image/svg+xml');
                    const svgElement = svgDocument.documentElement;
                    if (
                        svgElement.tagName !== 'svg' ||
                        svgDocument.querySelector('parsererror')
                    ) {
                        throw new Error('Mermaid returned an invalid SVG.');
                    }
                    diagramRef.current.replaceChildren(
                        document.importNode(svgElement, true)
                    );
                    setRenderState({ source: directedSource, error: '' });
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setRenderState({
                        source: directedSource,
                        error: 'This Mermaid diagram could not be rendered. The original source is shown below.'
                    });
                }
            })
            .finally(() => {
                cleanupMermaidElements(diagramId, diagramRef.current);
            });

        return () => {
            cancelled = true;
            diagramContainer?.replaceChildren();
            cleanupMermaidElements(diagramId, diagramContainer);
        };
    }, [diagramId, directedSource, source.length]);

    function zoomBy(factor: number) {
        setZoom(current => Math.min(4, Math.max(0.2, current * factor)));
    }

    function fitToScreen() {
        const container = containerRef.current;
        const svg = diagramRef.current?.querySelector('svg');
        if (!container || !svg) {
            setZoom(1);
            setPan({ x: 0, y: 0 });
            return;
        }
        const bounds = svg.getBoundingClientRect();
        const containerBounds = container.getBoundingClientRect();
        const naturalWidth = bounds.width / zoom;
        const naturalHeight = bounds.height / zoom;
        const nextZoom = Math.min(
            2,
            (containerBounds.width - 32) / Math.max(naturalWidth, 1),
            (containerBounds.height - 32) / Math.max(naturalHeight, 1)
        );
        setZoom(Math.max(0.2, nextZoom));
        setPan({ x: 0, y: 0 });
    }

    function resetView() {
        setZoom(1);
        setPan({ x: 0, y: 0 });
    }

    function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
        pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
        event.currentTarget.setPointerCapture(event.pointerId);
        if (pointers.current.size === 1) {
            panStart.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y };
        } else if (pointers.current.size === 2) {
            const [a, b] = [...pointers.current.values()];
            pinchDistance.current = Math.hypot(a.x - b.x, a.y - b.y);
        }
    }

    function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
        if (!pointers.current.has(event.pointerId)) return;
        pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (pointers.current.size >= 2) {
            const [a, b] = [...pointers.current.values()];
            const distance = Math.hypot(a.x - b.x, a.y - b.y);
            if (pinchDistance.current) {
                zoomBy(distance / pinchDistance.current);
            }
            pinchDistance.current = distance;
        } else if (panStart.current) {
            setPan({
                x: panStart.current.panX + event.clientX - panStart.current.x,
                y: panStart.current.panY + event.clientY - panStart.current.y
            });
        }
    }

    function handlePointerUp(event: ReactPointerEvent<HTMLDivElement>) {
        pointers.current.delete(event.pointerId);
        if (pointers.current.size < 2) pinchDistance.current = null;
        if (pointers.current.size === 0) panStart.current = null;
    }

    if (error) {
        return (
            <div className="mermaid-fallback" role="status">
                <strong>Diagram preview unavailable</strong>
                <p>{error}</p>
                <pre><code>{source}</code></pre>
            </div>
        );
    }

    function handleWheel(event: ReactWheelEvent<HTMLDivElement>) {
        event.preventDefault();
        zoomBy(event.deltaY < 0 ? 1.12 : 1 / 1.12);
    }

    return (
        <DiagramNavigation
            containerRef={containerRef}
            title="MERMAID DIAGRAM"
            directions={compatibleDirection ? ['TD', 'BT', 'LR', 'RL'] : undefined}
            direction={direction}
            onDirectionChange={setDirection}
            zoomPercent={zoom * 100}
            onMove={(x, y) => setPan(current => ({ x: current.x + x, y: current.y + y }))}
            onZoomIn={() => zoomBy(1.2)}
            onZoomOut={() => zoomBy(1 / 1.2)}
            onReset={resetView}
            onFit={fitToScreen}
            svgRef={diagramRef}
        >
            <div
                className="mermaid-diagram"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onWheel={handleWheel}
            >
                <div
                    className="mermaid-diagram-content"
                    ref={diagramRef}
                    style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
                    aria-label="AI-generated Mermaid diagram"
                />
            </div>
        </DiagramNavigation>
    );
}

function MarkdownCode({
    className,
    children,
    ...props
}: ComponentProps<'code'> & { node?: unknown }) {
    const language = /language-(\w+)/.exec(className ?? '')?.[1];
    const source = String(children ?? '').replace(/\n$/, '');
    if (language === 'mermaid') return <MermaidBlock source={source} />;
    return <code className={className} {...props}>{children}</code>;
}

export function MarkdownResponse({ markdown }: { markdown: string }) {
    return (
        <div className="ai-response">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
                skipHtml
                disallowedElements={['img']}
                components={{ code: MarkdownCode }}
            >
                {markdown.replace(/<br\s*\/?>/gi, '\n')}
            </ReactMarkdown>
        </div>
    );
}

function TimelineView({ sections }: { sections: ResponseSection[] }) {
    if (sections.length < 2) return <VisualizationFallback />;

    return (
        <div className="visual-timeline">
            <div className="visual-view-caption">Ordered as presented in the original response; no dates or durations have been inferred.</div>
            {sections.map((section, index) => (
                <article className="visual-timeline-item" key={`${section.title}-${index}`}>
                    <span className="visual-timeline-marker">{String(index + 1).padStart(2, '0')}</span>
                    <div className="visual-timeline-card">
                        <span className="visual-timeline-order">SOURCE STAGE {String(index + 1).padStart(2, '0')}</span>
                        <h3>{section.title}</h3>
                        <p>{section.body || 'No additional detail in the response.'}</p>
                    </div>
                </article>
            ))}
        </div>
    );
}

function VisualizationFallback() {
    return (
        <div className="visual-fallback" role="status">
            <Sparkles size={18} />
            <p>This response does not contain enough explicit structure for a reliable visualization. Switch to Detailed text to read the complete original response.</p>
        </div>
    );
}

function VisualizationLoading() {
    return <div className="visual-fallback" role="status">Loading this visualization…</div>;
}

export function AIVisualization({
    result,
    mode
}: {
    result: string;
    mode: Exclude<VisualizationMode, 'text' | 'cards'>;
}) {
    const sections = useMemo(() => splitResponseSections(result), [result]);
    if (mode === 'flow' || mode === 'mind') {
        return (
            <Suspense fallback={<VisualizationLoading />}>
                <LazyResponseGraph sections={sections} mode={mode} />
            </Suspense>
        );
    }
    if (mode === 'timeline') return <TimelineView sections={sections} />;
    return (
        <Suspense fallback={<VisualizationLoading />}>
            <LazyResponseDashboard sections={sections} />
        </Suspense>
    );
}

export function VisualizationModeButtons({
    active,
    modes,
    onChange,
    label = 'Choose a response view'
}: {
    active: VisualizationMode;
    modes?: VisualizationMode[];
    onChange: (mode: VisualizationMode) => void;
    label?: string;
}) {
    const availableModes = modes ? visualizationModes.filter(mode => modes.includes(mode.id)) : visualizationModes;
    return (
        <div className="visual-mode-switcher" role="tablist" aria-label={label}>
            {availableModes.map(mode => (
                <button
                    key={mode.id}
                    id={`view-tab-${mode.id}`}
                    type="button"
                    role="tab"
                    aria-selected={active === mode.id}
                    className={active === mode.id ? 'is-active' : ''}
                    onClick={() => onChange(mode.id)}
                >
                    {mode.label}
                </button>
            ))}
        </div>
    );
}
