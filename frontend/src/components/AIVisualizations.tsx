import { lazy, Suspense, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { ComponentProps } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { Sparkles } from 'lucide-react';

import {
    splitResponseSections,
    visualizationModes
} from './AIVisualizationData';
import type { ResponseSection, VisualizationMode } from './AIVisualizationData';

const LazyResponseGraph = lazy(() => import('./AIVisualizationGraph'));
const LazyResponseDashboard = lazy(() => import('./AIResponseDashboard'));

function MermaidBlock({ source }: { source: string }) {
    const generatedId = useId().replace(/:/g, '');
    const diagramRef = useRef<HTMLDivElement>(null);
    const [renderState, setRenderState] = useState({ source: '', error: '' });
    const error = source.length > 12000
        ? 'Diagram is too large to render. The original source is shown below.'
        : renderState.source === source
            ? renderState.error
            : '';

    useEffect(() => {
        let cancelled = false;
        if (source.length > 12000) return () => { cancelled = true; };

        void import('mermaid')
            .then(({ default: mermaid }) => {
                mermaid.initialize({
                    startOnLoad: false,
                    securityLevel: 'strict',
                    theme: 'dark',
                    flowchart: { htmlLabels: false }
                });
                return mermaid.render(`gradlaunch-${generatedId}`, source);
            })
            .then(({ svg }) => {
                if (!cancelled && diagramRef.current) {
                    diagramRef.current.innerHTML = svg;
                    setRenderState({ source, error: '' });
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setRenderState({
                        source,
                        error: 'This Mermaid diagram could not be rendered. The original source is shown below.'
                    });
                }
            });

        return () => { cancelled = true; };
    }, [generatedId, source]);

    if (error) {
        return (
            <div className="mermaid-fallback" role="status">
                <p>{error}</p>
                <pre><code>{source}</code></pre>
            </div>
        );
    }

    return <div className="mermaid-diagram" ref={diagramRef} aria-label="AI-generated Mermaid diagram" />;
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
