import { useState } from 'react';
import {
    Settings,
    Globe,
    ShieldCheck,
    Save,
    RotateCcw,
    Info,
    CheckCircle,
    BrainCircuit
} from 'lucide-react';

export default function SettingsPage() {

    const [language, setLanguage] = useState(
        () => localStorage.getItem('gradlaunch_language') || 'English'
    );

    const [historyEnabled, setHistoryEnabled] = useState(
        () => localStorage.getItem('gradlaunch_history') !== 'false'
    );

    const [saved, setSaved] = useState(false);

    function saveSettings() {

        localStorage.setItem(
            'gradlaunch_language',
            language
        );

        localStorage.setItem(
            'gradlaunch_history',
            String(historyEnabled)
        );

        setSaved(true);
    }

    function resetSettings() {

        setLanguage('English');
        setHistoryEnabled(true);

        localStorage.removeItem('gradlaunch_language');
        localStorage.removeItem('gradlaunch_history');

        setSaved(false);
    }

    return (

        <div className="space-y-6">

            <div>

                <h1 className="flex items-center gap-3 text-3xl font-bold text-white">
                    <Settings className="text-violet-400" />
                    Settings
                </h1>

                <p className="mt-2 text-slate-400">
                    Customize your GradLaunch AI experience.
                </p>

            </div>

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

                <h2 className="mb-6 flex items-center gap-3 text-xl font-bold text-violet-400">
                    <Globe size={23} />
                    Language Preferences
                </h2>

                <label className="mb-3 block text-white">
                    Preferred AI Chat Response Language
                </label>

                <select
                    value={language}
                    onChange={event => {
                        setLanguage(event.target.value);
                        setSaved(false);
                    }}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white outline-none focus:border-violet-500"
                >

                    <option>English</option>
                    <option>Hindi</option>
                    <option>Hinglish</option>

                </select>

            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

                <h2 className="mb-6 flex items-center gap-3 text-xl font-bold text-violet-400">
                    <BrainCircuit size={23} />
                    AI Preferences
                </h2>

                <label className="flex items-center justify-between gap-4">

                    <div>

                        <p className="font-semibold text-white">
                            Conversation Context
                        </p>

                        <p className="mt-2 text-sm text-slate-400">
                            Allow previous messages to be included
                            in AI chat requests.
                        </p>

                    </div>

                    <input
                        type="checkbox"
                        checked={historyEnabled}
                        onChange={event => {
                            setHistoryEnabled(event.target.checked);
                            setSaved(false);
                        }}
                        className="h-6 w-6 accent-violet-600"
                    />

                </label>

            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

                <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-violet-400">
                    <ShieldCheck size={23} />
                    Privacy and Security
                </h2>

                <p className="leading-8 text-slate-300">
                    Your preferences are stored locally in your
                    browser. AI requests are processed through
                    external AI providers. Avoid submitting
                    passwords, API keys, personal contact
                    information or sensitive documents.
                </p>

            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

                <h2 className="mb-6 flex items-center gap-3 text-xl font-bold text-violet-400">
                    <Info size={23} />
                    About GradLaunch AI
                </h2>

                <div className="space-y-4 text-slate-300">

                    <p>
                        <strong>Application:</strong> GradLaunch AI
                    </p>

                    <p>
                        <strong>Version:</strong> 1.0.0
                    </p>

                    <p>
                        <strong>AI Integration:</strong> UnoRouter API
                    </p>

                    <p>
                        <strong>Frontend:</strong> React + TypeScript
                    </p>

                    <p>
                        <strong>Backend:</strong> Node.js + Express
                    </p>

                    <p>
                        <strong>Purpose:</strong> AI-powered career
                        guidance and student development.
                    </p>

                </div>

            </section>

            {saved && (

                <div className="flex items-center gap-3 rounded-xl bg-emerald-500/10 p-4 text-emerald-400">

                    <CheckCircle size={22} />
                    Settings saved successfully!

                </div>

            )}

            <div className="flex flex-wrap gap-4">

                <button
                    onClick={saveSettings}
                    className="flex items-center gap-3 rounded-xl bg-violet-600 px-6 py-4 font-semibold text-white hover:bg-violet-500"
                >

                    <Save size={20} />
                    Save Settings

                </button>

                <button
                    onClick={resetSettings}
                    className="flex items-center gap-3 rounded-xl border border-slate-700 px-6 py-4 text-slate-300 hover:bg-slate-800"
                >

                    <RotateCcw size={20} />
                    Reset Settings

                </button>

            </div>

        </div>

    );
}