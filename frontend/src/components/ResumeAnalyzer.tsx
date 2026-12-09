import { useState } from 'react';
import { FileText, LoaderCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { analyzeResume } from '../services/api';

export default function ResumeAnalyzer() {

    const [resumeText, setResumeText] = useState('');
    const [targetRole, setTargetRole] = useState('');
    const [result, setResult] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleAnalyze() {

        if (!resumeText.trim() || !targetRole.trim()) {
            setError('Please complete all fields.');
            return;
        }

        setLoading(true);
        setError('');
        setResult('');

        try {

            const analysis = await analyzeResume({
                resumeText,
                targetRole
            });

            setResult(analysis);

        } catch (err) {

            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to analyze resume.'
            );

        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-8">

            <div>
                <h1 className="text-3xl font-bold text-white">
                    AI Resume Analyzer
                </h1>

                <p className="mt-3 text-slate-400">
                    Analyze your resume and receive
                    personalized AI-powered improvement
                    recommendations.
                </p>
            </div>

            <div className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900 p-6">

                <div>
                    <label
                        htmlFor="resume-text"
                        className="mb-3 block font-medium text-white"
                    >
                        Your Resume
                    </label>

                    <textarea
                        id="resume-text"
                        value={resumeText}
                        onChange={(e) => setResumeText(e.target.value)}
                        placeholder="Paste your resume content here..."
                        rows={12}
                        maxLength={12000}
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white outline-none focus:border-violet-500"
                    />

                    <p className="mt-2 text-sm text-slate-400">
                        {resumeText.length} / 12000 characters
                    </p>
                </div>

                <div>
                    <label
                        htmlFor="target-role"
                        className="mb-3 block font-medium text-white"
                    >
                        Target Job Role
                    </label>

                    <input
                        id="target-role"
                        type="text"
                        value={targetRole}
                        onChange={(e) => setTargetRole(e.target.value)}
                        placeholder="AWS Cloud Engineer, Software Developer..."
                        maxLength={200}
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white outline-none focus:border-violet-500"
                    />
                </div>

                <div className="rounded-xl border border-slate-700 bg-slate-950 p-4 text-sm text-slate-400">
                    Resume text is sent to an external AI
                    provider for analysis. Remove your name,
                    phone number, address, email and other
                    sensitive information before submitting.
                    ATS scores are AI estimates only.
                </div>

                {error && (
                    <div
                        role="alert"
                        className="rounded-xl bg-red-500/10 p-4 text-red-400"
                    >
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
                        <FileText />
                    )}

                    {loading
                        ? 'Analyzing Your Resume...'
                        : 'Analyze My Resume'}
                </button>

            </div>

            {result && (
                <div className="rounded-2xl border border-violet-500/30 bg-slate-900 p-6">

                    <h2 className="mb-6 text-2xl font-bold text-violet-400">
                        Your AI Resume Analysis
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