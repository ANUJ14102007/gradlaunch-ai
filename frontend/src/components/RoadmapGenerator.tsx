import { useState } from 'react';
import { Map, LoaderCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { generateRoadmap } from '../services/api';

export default function RoadmapGenerator() {

    const [careerGoal, setCareerGoal] = useState('');
    const [currentLevel, setCurrentLevel] = useState('Beginner');
    const [duration, setDuration] = useState('6 Months');
    const [dailyHours, setDailyHours] = useState('2 Hours');
    const [result, setResult] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleGenerate() {

        if (!careerGoal.trim()) {
            setError('Please enter your career goal.');
            return;
        }

        setLoading(true);
        setError('');
        setResult('');

        try {
            const roadmap = await generateRoadmap({
                careerGoal,
                currentLevel,
                duration,
                dailyHours
            });

            setResult(roadmap);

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
        <div className="space-y-8">

            <div>
                <h1 className="text-3xl font-bold text-white">
                    Roadmap Generator
                </h1>

                <p className="mt-3 text-slate-400">
                    Create your personalized AI-powered
                    career learning roadmap.
                </p>
            </div>

            <div className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900 p-6">

                <div>
                    <label htmlFor="career-goal" className="mb-3 block text-white">
                        Career Goal
                    </label>

                    <input
                        id="career-goal"
                        type="text"
                        value={careerGoal}
                        onChange={(e) => setCareerGoal(e.target.value)}
                        placeholder="AWS Cloud Engineer, Software Developer..."
                        className={inputStyle}
                    />
                </div>

                <div>
                    <label htmlFor="current-level" className="mb-3 block text-white">
                        Current Skill Level
                    </label>

                    <select
                        id="current-level"
                        value={currentLevel}
                        onChange={(e) => setCurrentLevel(e.target.value)}
                        className={inputStyle}
                    >
                        <option>Beginner</option>
                        <option>Intermediate</option>
                        <option>Advanced</option>
                    </select>
                </div>

                <div className="grid gap-6 md:grid-cols-2">

                    <div>
                        <label htmlFor="duration" className="mb-3 block text-white">
                            Learning Duration
                        </label>

                        <select
                            id="duration"
                            value={duration}
                            onChange={(e) => setDuration(e.target.value)}
                            className={inputStyle}
                        >
                            <option>1 Month</option>
                            <option>3 Months</option>
                            <option>6 Months</option>
                            <option>9 Months</option>
                            <option>12 Months</option>
                        </select>
                    </div>

                    <div>
                        <label htmlFor="daily-hours" className="mb-3 block text-white">
                            Daily Available Time
                        </label>

                        <select
                            id="daily-hours"
                            value={dailyHours}
                            onChange={(e) => setDailyHours(e.target.value)}
                            className={inputStyle}
                        >
                            <option>30 Minutes</option>
                            <option>1 Hour</option>
                            <option>2 Hours</option>
                            <option>3 Hours</option>
                            <option>4 Hours</option>
                        </select>
                    </div>

                </div>

                {error && (
                    <div role="alert" className="rounded-xl bg-red-500/10 p-4 text-red-400">
                        {error}
                    </div>
                )}

                <button
                    onClick={handleGenerate}
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-violet-600 px-6 py-4 font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
                >
                    {loading ? (
                        <LoaderCircle className="animate-spin" />
                    ) : (
                        <Map />
                    )}

                    {loading
                        ? 'Generating Your Roadmap...'
                        : 'Generate My Roadmap'}
                </button>

            </div>

            {result && (
                <div className="rounded-2xl border border-violet-500/30 bg-slate-900 p-6">

                    <h2 className="mb-6 text-2xl font-bold text-violet-400">
                        Your Personalized Learning Roadmap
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