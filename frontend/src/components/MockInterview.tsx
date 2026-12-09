
import { useState } from 'react';
import { Mic, LoaderCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { generateMockInterview } from '../services/api';

export default function MockInterview() {

    const [targetRole, setTargetRole] = useState('');
    const [experienceLevel, setExperienceLevel] = useState('Beginner');
    const [interviewType, setInterviewType] = useState('Technical and HR');
    const [result, setResult] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleGenerate() {

        if (!targetRole.trim()) {
            setError('Please enter your target job role.');
            return;
        }

        setLoading(true);
        setError('');
        setResult('');

        try {
            const interview = await generateMockInterview({
                targetRole,
                experienceLevel,
                interviewType
            });

            setResult(interview);

        } catch (err) {

            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to generate mock interview.'
            );

        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-8">

            <div>
                <h1 className="text-3xl font-bold text-white">
                    AI Mock Interview
                </h1>

                <p className="mt-3 text-slate-400">
                    Prepare confidently for your next interview with personalized AI-generated questions and answers.
                </p>
            </div>

            <div className="space-y-6 rounded-3xl border border-slate-800 bg-slate-900 p-6">

                <div>
                    <label className="mb-3 block font-medium text-white">
                        Target Job Role
                    </label>

                    <input
                        type="text"
                        value={targetRole}
                        onChange={(e) => setTargetRole(e.target.value)}
                        placeholder="e.g. AWS Cloud Engineer"
                        maxLength={200}
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white outline-none focus:border-violet-500"
                    />
                </div>

                <div>
                    <label className="mb-3 block font-medium text-white">
                        Experience Level
                    </label>

                    <select
                        value={experienceLevel}
                        onChange={(e) => setExperienceLevel(e.target.value)}
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white outline-none focus:border-violet-500"
                    >
                        <option>Beginner</option>
                        <option>Intermediate</option>
                        <option>Advanced</option>
                        <option>Fresher</option>
                    </select>
                </div>

                <div>
                    <label className="mb-3 block font-medium text-white">
                        Interview Type
                    </label>

                    <select
                        value={interviewType}
                        onChange={(e) => setInterviewType(e.target.value)}
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white outline-none focus:border-violet-500"
                    >
                        <option>Technical and HR</option>
                        <option>Technical</option>
                        <option>HR</option>
                        <option>Behavioral</option>
                        <option>Scenario Based</option>
                        <option>Mixed Interview</option>
                    </select>
                </div>

                {error && (
                    <div role="alert" className="rounded-xl bg-red-500/10 p-4 text-red-400">
                        {error}
                    </div>
                )}

                <button
                    type="button"
                    onClick={handleGenerate}
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-violet-600 p-4 font-bold text-white transition hover:bg-violet-500 disabled:opacity-50"
                >

                    {loading ? (
                        <>
                            <LoaderCircle className="animate-spin" />
                            Generating Interview...
                        </>
                    ) : (
                        <>
                            <Mic size={22} />
                            Generate Mock Interview
                        </>
                    )}

                </button>

            </div>

            {result && (
                <div className="rounded-3xl border border-violet-500/30 bg-slate-900 p-6">

                    <h2 className="mb-6 text-2xl font-bold text-violet-400">
                        Your Personalized Mock Interview
                    </h2>

                    <div className="ai-response overflow-x-auto text-slate-200">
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
