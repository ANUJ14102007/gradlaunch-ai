import { useMemo, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import {
    ArrowDownToLine,
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Clipboard,
    FileText,
    Sparkles
} from 'lucide-react';
import {
    AIVisualization,
    MarkdownResponse,
    VisualizationModeButtons
} from './AIVisualizations';
import { splitResponseSections } from './AIVisualizationData';
import type { ResponseSection, VisualizationMode } from './AIVisualizationData';

export type AIResultVariant =
    | 'career'
    | 'skills'
    | 'roadmap'
    | 'resume'
    | 'interview';

type CompletionState = {
    completed: string[];
    notice: string;
};

type AIResultPanelProps = {
    title: string;
    result: string;
    variant: AIResultVariant;
};

function getEstimatedATSScore(markdown: string): number | null {
    const match = markdown.match(
        /\bATS(?:\s+compatibility)?\s+score\b[^\d]{0,24}(\d{1,3})(?:\s*\/\s*100|\s+out\s+of\s+100|%)/i
    );
    if (!match) return null;

    const score = Number(match[1]);
    return score >= 0 && score <= 100 ? score : null;
}

function getCompletionKey(markdown: string): string {
    let hash = 2166136261;
    for (let index = 0; index < markdown.length; index += 1) {
        hash ^= markdown.charCodeAt(index);
        hash = Math.imul(hash, 16777619);
    }
    return `gradlaunch-roadmap-${(hash >>> 0).toString(16)}`;
}

function loadMilestones(key: string): CompletionState {
    if (!key) return { completed: [], notice: '' };
    try {
        const saved = localStorage.getItem(key);
        const parsed: unknown = saved ? JSON.parse(saved) : [];
        return {
            completed: Array.isArray(parsed)
                ? parsed.filter((item): item is string => typeof item === 'string')
                : [],
            notice: ''
        };
    } catch {
        return {
            completed: [],
            notice: 'Milestone progress could not be loaded from this browser.'
        };
    }
}

function ResultActions({ result }: { result: string }) {
    const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');

    async function copyResult() {
        try {
            await navigator.clipboard.writeText(result);
            setCopyState('copied');
            window.setTimeout(() => setCopyState('idle'), 1800);
        } catch {
            setCopyState('error');
        }
    }

    function exportResult(extension: 'md' | 'txt') {
        const blob = new Blob([result], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `gradlaunch-result.${extension}`;
        anchor.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    return (
        <div className="result-actions" aria-label="Result actions">
            <button type="button" onClick={copyResult} title="Copy result">
                {copyState === 'copied' ? <Check size={15} /> : <Clipboard size={15} />}
                <span>{copyState === 'copied' ? 'Copied' : 'Copy'}</span>
            </button>
            <button type="button" onClick={() => exportResult('md')} title="Export Markdown">
                <FileText size={15} /><span>Markdown</span>
            </button>
            <button type="button" onClick={() => exportResult('txt')} title="Export text">
                <ArrowDownToLine size={15} /><span>Text</span>
            </button>
            {copyState === 'error' && (
                <span className="result-action-error" role="status">
                    Clipboard access unavailable
                </span>
            )}
        </div>
    );
}

export { ResultActions };

export function SkillBadge({ children }: { children: string }) {
    return <span className="skill-badge">{children}</span>;
}

export function ScoreRing({ score }: { score: number }) {
    return (
        <div
            className="score-ring"
            style={{ '--score': `${score}%` } as CSSProperties}
            role="img"
            aria-label={`AI-estimated ATS score: ${score} out of 100`}
        >
            <span><strong>{score}</strong><small>/ 100</small></span>
        </div>
    );
}

function ResultSectionCard({
    section,
    index,
    open,
    onToggle,
    variant,
    completed,
    onComplete
}: {
    section: ResponseSection;
    index: number;
    open: boolean;
    onToggle: () => void;
    variant: AIResultVariant;
    completed: boolean;
    onComplete: (checked: boolean) => void;
}) {
    const skillTone = variant === 'skills' && /skill|technology|technologies/i.test(section.title)
        ? /missing|gap|develop|learn/i.test(section.title)
            ? 'missing'
            : /recommend|required|target|priority/i.test(section.title)
                ? 'recommended'
                : /current|existing|already|have/i.test(section.title)
                    ? 'existing'
                    : ''
        : '';
    const skillItems = variant === 'skills' && /skill|technology|technologies/i.test(section.title)
        ? [...section.body.matchAll(/^\s*[-*+]\s+(.+)$/gm)]
            .map(match => match[1].replace(/[`*_~]/g, '').trim())
            .filter(item => item.length > 0 && item.length <= 60)
        : [];

    return (
        <section className={`result-section${index === 0 && variant === 'career' ? ' result-section-featured' : ''}${skillTone ? ` result-section-${skillTone}` : ''}`}>
            <div className="result-section-heading">
                {variant === 'roadmap' && (
                    <span className={`timeline-marker${completed ? ' is-complete' : ''}`} aria-hidden="true">
                        {completed ? <Check size={13} /> : String(index + 1).padStart(2, '0')}
                    </span>
                )}
                <button
                    className="result-section-toggle"
                    type="button"
                    aria-expanded={open}
                    onClick={onToggle}
                >
                    {variant !== 'roadmap' && (
                        <span className="result-section-icon" aria-hidden="true">
                            <Sparkles size={15} />
                        </span>
                    )}
                    <span>{section.title}</span>
                    <ChevronDown className={open ? 'is-open' : ''} size={17} />
                </button>
                {variant === 'roadmap' && (
                    <label className="milestone-check">
                        <input
                            type="checkbox"
                            checked={completed}
                            onChange={event => onComplete(event.target.checked)}
                        />
                        <span>{completed ? 'Complete' : 'Mark done'}</span>
                    </label>
                )}
            </div>
            {open && (
                <div className="result-section-body">
                    {skillItems.length > 0 && (
                        <div className="skill-badge-list" aria-label={`${section.title} visual summary`}>
                            {skillItems.map((item, itemIndex) => (
                                <SkillBadge key={`${item}-${itemIndex}`}>{item}</SkillBadge>
                            ))}
                        </div>
                    )}
                    <MarkdownResponse markdown={section.body} />
                </div>
            )}
        </section>
    );
}

export default function AIResultPanel({ title, result, variant }: AIResultPanelProps) {
    const normalizedResult = useMemo(
        () => result.replace(/<br\s*\/?>/gi, '\n').trim(),
        [result]
    );
    const sections = useMemo(
        () => splitResponseSections(normalizedResult),
        [normalizedResult]
    );
    const [activeMode, setActiveMode] = useState<VisualizationMode>('cards');
    const [expandedSections, setExpandedSections] = useState<number[]>(
        () => sections.map((_, index) => index)
    );
    const [activeInterviewSection, setActiveInterviewSection] = useState(0);
    const completionKey = useMemo(
        () => variant === 'roadmap' ? getCompletionKey(normalizedResult) : '',
        [normalizedResult, variant]
    );
    const [completionState, setCompletionState] = useState<CompletionState>(
        () => loadMilestones(completionKey)
    );
    const { completed: completedMilestones, notice: storageNotice } = completionState;
    const score = variant === 'resume' ? getEstimatedATSScore(normalizedResult) : null;
    const isInterview = variant === 'interview';

    function toggleSection(index: number) {
        setExpandedSections(current => current.includes(index)
            ? current.filter(item => item !== index)
            : [...current, index]
        );
    }

    function toggleAllSections() {
        setExpandedSections(current => current.length === sections.length
            ? []
            : sections.map((_, index) => index)
        );
    }

    function setMilestoneComplete(index: number, checked: boolean) {
        const milestoneId = `${index}`;
        const next = checked
            ? [...new Set([...completedMilestones, milestoneId])]
            : completedMilestones.filter(item => item !== milestoneId);
        setCompletionState({ completed: next, notice: '' });
        try {
            localStorage.setItem(completionKey, JSON.stringify(next));
        } catch {
            setCompletionState({
                completed: next,
                notice: 'Milestone progress is temporary because browser storage is unavailable.'
            });
        }
    }

    function tiltCard(event: PointerEvent<HTMLElement>) {
        if (event.pointerType === 'touch' || window.matchMedia('(hover: none)').matches) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        const x = (event.clientY - bounds.top) / bounds.height;
        const y = (event.clientX - bounds.left) / bounds.width;
        event.currentTarget.style.setProperty('--result-tilt-x', `${(0.5 - x) * 2.2}deg`);
        event.currentTarget.style.setProperty('--result-tilt-y', `${(y - 0.5) * 2.8}deg`);
    }

    function resetTilt(event: PointerEvent<HTMLElement>) {
        event.currentTarget.style.setProperty('--result-tilt-x', '0deg');
        event.currentTarget.style.setProperty('--result-tilt-y', '0deg');
    }

    const visibleSections = isInterview
        ? sections.filter((_, index) => index === activeInterviewSection)
        : sections;

    return (
        <article
            className={`ai-result-card result-variant-${variant}`}
            onPointerMove={tiltCard}
            onPointerLeave={resetTilt}
        >
            <div className="ai-result-header">
                <div className="result-title-wrap">
                    <span className="result-success-mark"><Check size={15} /></span>
                    <div>
                        <span className="result-kicker">PERSONALIZED AI RESULT</span>
                        <h2>{title}</h2>
                    </div>
                </div>
                <ResultActions result={result} />
            </div>

            {score !== null && (
                <div className="resume-score-summary">
                    <ScoreRing score={score} />
                    <p><strong>AI-estimated ATS score</strong><span>This is an estimate, not an official ATS result.</span></p>
                </div>
            )}

            <VisualizationModeButtons active={activeMode} onChange={setActiveMode} />

            {isInterview && sections.length > 1 && (
                <div className="interview-result-progress">
                    <span>SECTION {String(activeInterviewSection + 1).padStart(2, '0')} / {String(sections.length).padStart(2, '0')}</span>
                    <span className="interview-progress-track">
                        <i style={{ width: `${((activeInterviewSection + 1) / sections.length) * 100}%` }} />
                    </span>
                    <div>
                        <button
                            type="button"
                            aria-label="Previous interview section"
                            disabled={activeInterviewSection === 0}
                            onClick={() => setActiveInterviewSection(index => Math.max(0, index - 1))}
                        >
                            <ChevronLeft size={17} /> Previous
                        </button>
                        <button
                            type="button"
                            aria-label="Next interview section"
                            disabled={activeInterviewSection === sections.length - 1}
                            onClick={() => setActiveInterviewSection(index => Math.min(sections.length - 1, index + 1))}
                        >
                            Next <ChevronRight size={17} />
                        </button>
                    </div>
                </div>
            )}

            {activeMode === 'cards' && !isInterview && (
                <button className="result-expand-all" type="button" onClick={toggleAllSections}>
                    {expandedSections.length === sections.length ? 'Collapse sections' : 'Expand sections'}
                </button>
            )}

            {activeMode === 'cards' ? (
                <div className="result-sections">
                    {visibleSections.map((section, index) => {
                        const actualIndex = isInterview ? activeInterviewSection : index;
                        const milestoneId = `${actualIndex}`;
                        return (
                            <ResultSectionCard
                                key={`${actualIndex}-${section.title}`}
                                section={section}
                                index={actualIndex}
                                variant={variant}
                                open={expandedSections.includes(actualIndex)}
                                onToggle={() => toggleSection(actualIndex)}
                                completed={completedMilestones.includes(milestoneId)}
                                onComplete={checked => setMilestoneComplete(actualIndex, checked)}
                            />
                        );
                    })}
                </div>
            ) : activeMode === 'text' ? (
                <MarkdownResponse markdown={normalizedResult} />
            ) : (
                <AIVisualization result={normalizedResult} mode={activeMode} />
            )}
            {storageNotice && <p className="result-storage-notice" role="status">{storageNotice}</p>}
        </article>
    );
}
