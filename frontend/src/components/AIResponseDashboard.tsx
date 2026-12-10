import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from 'recharts';
import { Sparkles } from 'lucide-react';

import type { ResponseSection } from './AIVisualizationData';

function DashboardFallback() {
    return (
        <div className="visual-fallback" role="status">
            <Sparkles size={18} />
            <p>This response does not contain enough explicit structure for a reliable dashboard. Switch to Detailed text to read the complete original response.</p>
        </div>
    );
}

export default function AIResponseDashboard({ sections }: { sections: ResponseSection[] }) {
    const data = sections.map(section => ({
        name: section.title.length > 20 ? `${section.title.slice(0, 18)}…` : section.title,
        details: (section.body.match(/^\s*(?:[-*+]|\d+[.)])\s+/gm) ?? []).length
    })).filter(section => section.details > 0);

    if (sections.length < 2) return <DashboardFallback />;

    return (
        <div className="visual-dashboard">
            <div className="visual-dashboard-metrics">
                <article><span>RESPONSE SECTIONS</span><strong>{sections.length}</strong><small>Headings found</small></article>
                <article><span>RESPONSE WORDS</span><strong>{sections.reduce((total, section) => total + section.body.split(/\s+/).filter(Boolean).length, 0)}</strong><small>Across all sections</small></article>
                <article><span>LIST DETAILS</span><strong>{sections.reduce((total, section) => total + (section.body.match(/^\s*(?:[-*+]|\d+[.)])\s+/gm) ?? []).length, 0)}</strong><small>Explicit items found</small></article>
            </div>
            {data.length > 0 ? (
                <div className="visual-chart-panel">
                    <h3>Explicit list items by section</h3>
                    <p>Counts are derived from the response structure, not skill scores or estimates.</p>
                    <div className="visual-chart">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data} margin={{ top: 10, right: 12, bottom: 8, left: -16 }}>
                                <CartesianGrid stroke="rgba(165, 176, 215, .12)" vertical={false} />
                                <XAxis dataKey="name" tick={{ fill: '#aeb8d2', fontSize: 10 }} axisLine={false} tickLine={false} />
                                <YAxis allowDecimals={false} tick={{ fill: '#8793b1', fontSize: 10 }} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ background: '#151b35', border: '1px solid rgba(151, 137, 229, .35)', borderRadius: 10, color: '#edf0ff' }} />
                                <Bar dataKey="details" name="Explicit items" fill="url(#response-chart-gradient)" radius={[6, 6, 0, 0]} />
                                <defs>
                                    <linearGradient id="response-chart-gradient" x1="0" y1="0" x2="1" y2="1">
                                        <stop offset="0%" stopColor="#9b7cf6" />
                                        <stop offset="100%" stopColor="#62dfe0" />
                                    </linearGradient>
                                </defs>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            ) : (
                <p className="visual-view-caption">No explicit list data was found for a chart. The summary above uses only counts from the original response.</p>
            )}
        </div>
    );
}
