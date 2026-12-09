import { useState } from 'react';
import { BrainCircuit, LoaderCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { analyzeSkillGap } from '../services/api';

export default function SkillGapAnalyzer() {
    const [skills, setSkills] = useState('');
    const [targetRole, setTargetRole] = useState('');
    const [result, setResult] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleAnalyze() {
        if (!skills.trim() || !targetRole.trim()) {
            setError('Please complete all fields.');
            return;
        }

        setLoading(true);
        setError('');
        setResult('');

        try {
            const analysis = await analyzeSkillGap({
                skills,
                targetRole
            });

            setResult(analysis);

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Something went wrong.'
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-8">

            <div>
                <h1 className="text-3xl font-bold text-white">
                    Skill Gap Analyzer
                </h1>

                <p className="mt-3 text-slate-400">
                    Discover the skills you need to achieve your
                    dream career.
                </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-6">

                <div>
                    <label className="block mb-3 text-white">
                        Your Current Skills
                    </label>

                    <textarea
                        value={skills}
                        onChange={(e) => setSkills(e.target.value)}
                        placeholder="C, HTML, CSS, Python..."
                        rows={5}
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white outline-none focus:border-violet-500"
                    />
                </div>

                <div>
                    <label className="block mb-3 text-white">
                        Target Job Role
                    </label>

                    <input
                        type="text"
                        value={targetRole}
                        onChange={(e) => setTargetRole(e.target.value)}
                        placeholder="AWS Cloud Engineer"
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white outline-none focus:border-violet-500"
                    />
                </div>

                {error && (
                    <div className="rounded-xl bg-red-500/10 p-4 text-red-400">
                        {error}
                    </div>
                )}

                <button
                    onClick={handleAnalyze}
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-violet-600 px-6 py-4 font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
                >
                    {loading ? (
                        <LoaderCircle className="animate-spin" />
                    ) : (
                        <BrainCircuit />
                    )}

                    {loading
                        ? 'Analyzing Your Skills...'
                        : 'Analyze My Skill Gap'}
                </button>

            </div>

            {result && (
                <div className="rounded-2xl border border-violet-500/30 bg-slate-900 p-6">

                    <h2 className="mb-6 text-2xl font-bold text-violet-400">
                        Your Personalized Skill Gap Analysis
                    </h2>

                    <div className="ai-response text-slate-200">
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            skipHtml
                            disallowedElements={['img']}
                        >
                            {result.replace(/<br\s*\/?>/gi, ' ')}
                        </ReactMarkdown>
                    </div>

                </div>
            )}

        </div>
    );
}