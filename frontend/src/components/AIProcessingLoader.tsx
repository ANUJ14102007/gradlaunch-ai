import { Sparkles } from 'lucide-react';

type AIProcessingLoaderProps = {
    label?: string;
    compact?: boolean;
};

export default function AIProcessingLoader({
    label = 'Preparing your result',
    compact = false
}: AIProcessingLoaderProps) {
    return (
        <span
            className={`ai-processing${compact ? ' ai-processing-compact' : ''}`}
            role="status"
        >
            <span className="processing-orb" aria-hidden="true">
                <Sparkles size={compact ? 14 : 19} />
            </span>
            <span className="processing-copy">
                <strong>{label}</strong>
                {!compact && <small>Connecting your goals to useful next steps</small>}
            </span>
            <span className="processing-dots" aria-hidden="true"><i /><i /><i /></span>
        </span>
    );
}
