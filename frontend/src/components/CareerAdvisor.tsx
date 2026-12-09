import { useState } from 'react';
import { Sparkles, LoaderCircle } from 'lucide-react';
import { generateCareerGuidance } from '../services/api';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
export default function CareerAdvisor() {
    const [education, setEducation] = useState('');
    const [skills, setSkills] = useState('');
    const [goal, setGoal] = useState('');
    const [result, setResult] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleGenerate() {
        if (!education.trim() || !skills.trim() || !goal.trim()) {
            setError('Please complete all fields.');
            return;
        }

        setLoading(true);
        setError('');
        setResult('');

        try {
            const guidance = await generateCareerGuidance({
                education,
                skills,
                goal
            });

            setResult(guidance);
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

    const inputStyle =
        'w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white outline-none focus:border-violet-500';

    return (
        <div className="space-y-6">

            <h1 className="text-3xl font-bold text-white">
                AI Career Advisor
            </h1>

            <p className="text-slate-400">
                Discover your personalized career roadmap.
            </p>

            <div className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-6">

                <label className="block">
                    <span className="mb-2 block text-white">
                        Your Education
                    </span>

                    <input
                        className={inputStyle}
                        value={education}
                        maxLength={2000}
                        onChange={e => setEducation(e.target.value)}
                        placeholder="B.Tech CSE First Year"
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-white">
                        Current Skills
                    </span>

                    <textarea
                        className={inputStyle}
                        value={skills}
                        maxLength={2000}
                        onChange={e => setSkills(e.target.value)}
                        placeholder="C, HTML, CSS, Python"
                        rows={4}
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-white">
                        Career Goal
                    </span>

                    <input
                        className={inputStyle}
                        value={goal}
                        maxLength={2000}
                        onChange={e => setGoal(e.target.value)}
                        placeholder="AWS Cloud Engineer"
                    />
                </label>

                <p className="text-sm text-slate-400">
                    Inputs are sent to an external AI provider.
                    Do not enter private or sensitive information.
                </p>

                <button
                    onClick={handleGenerate}
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-violet-600 p-4 font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
                >
                    {loading
                        ? <LoaderCircle className="animate-spin" />
                        : <Sparkles />}

                    {loading
                        ? 'Generating Career Guidance...'
                        : 'Generate Career Guidance'}
                </button>

                {error && (
                    <p className="text-red-400">{error}</p>
                )}

            </div>

            {result && (
                <div className="rounded-2xl border border-violet-500/30 bg-slate-900 p-6">

                    <h2 className="mb-5 text-2xl font-bold text-violet-400">
                        Your Personalized Career Guidance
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