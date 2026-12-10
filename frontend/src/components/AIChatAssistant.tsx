import { useState } from 'react';
import { Bot, Send, Sparkles, Trash2, User } from 'lucide-react';

import { sendChatMessage } from '../services/api';
import AIProcessingLoader from './AIProcessingLoader';
import { ResultActions } from './AIResultPanel';
import {
    AIVisualization,
    MarkdownResponse,
    VisualizationModeButtons
} from './AIVisualizations';
import type { VisualizationMode } from './AIVisualizationData';

type ChatResponseMode = Exclude<VisualizationMode, 'cards'>;

type Message = {
    role: 'user' | 'assistant';
    content: string;
};

export default function AIChatAssistant() {

    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [responseModes, setResponseModes] = useState<Record<number, ChatResponseMode>>({});

    const suggestions = [
        'How can I become an AWS Cloud Engineer?',
        'Which programming language should I learn first?',
        'How can I prepare for internships?',
        'Suggest projects for a CSE student.'
    ];

    async function handleSend(text: string) {

        const message = text.trim();

        if (!message || loading) return;

        setError('');

        const history = [...messages];

        setMessages([
            ...history,
            { role: 'user', content: message }
        ]);

        setInput('');
        setLoading(true);

        try {

            const language =
                localStorage.getItem('gradlaunch_language')
                || 'English';

            const historyEnabled =
                localStorage.getItem('gradlaunch_history')
                !== 'false';

            const response = await sendChatMessage({
                message: `Please respond in ${language}.\n\n${message}`,
                history: historyEnabled ? history.slice(-8) : []
            });

            if (typeof response !== 'string' || !response.trim()) {
                throw new Error('Empty AI response received.');
            }

            setMessages(previous => [
                ...previous,
                {
                    role: 'assistant',
                    content: response
                }
            ]);

        } catch (err) {

            setMessages(history);
            setInput(message);

            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to generate AI response.'
            );

        } finally {
            setLoading(false);
        }
    }

    function clearChat() {
        setMessages([]);
        setInput('');
        setError('');
        setResponseModes({});
    }

    return (

        <div className="space-y-6">

            <div className="flex items-center justify-between gap-4">

                <div>
                    <h1 className="text-3xl font-bold text-white">
                        AI Chat Assistant
                    </h1>

                    <p className="mt-2 text-slate-400">
                        Your intelligent career and learning assistant.
                    </p>
                </div>

                <button
                    onClick={clearChat}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                >
                    <Trash2 size={18} />
                    Clear Chat
                </button>

            </div>

            <div className="chat-shell rounded-2xl border border-slate-800 bg-slate-900 p-6">

                <div className="min-h-[400px] max-h-[650px] overflow-y-auto space-y-6">

                    {messages.length === 0 && (

                        <div className="chat-empty-state py-10 text-center">

                            <div className="chat-empty-orb mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-violet-600/20 text-violet-400">
                                <Bot size={42} />
                            </div>

                            <h2 className="text-2xl font-bold text-white">
                                Welcome to GradLaunch AI
                            </h2>

                            <p className="mt-3 text-slate-400">
                                Ask questions about careers, skills,
                                projects and interview preparation.
                            </p>

                            <div className="mt-8 grid gap-4 md:grid-cols-2">

                                {suggestions.map(question => (

                                    <button
                                        key={question}
                                        onClick={() => handleSend(question)}
                                        className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950 p-4 text-left text-slate-300 hover:border-violet-500 hover:bg-violet-600/10"
                                    >
                                        <Sparkles
                                            size={20}
                                            className="shrink-0 text-violet-400"
                                        />

                                        {question}

                                    </button>

                                ))}

                            </div>

                        </div>

                    )}

                    {messages.map((message, index) => {
                        const responseMode = responseModes[index] ?? 'text';
                        return (

                            <div
                                key={index}
                                className={`chat-message flex gap-3 ${message.role === 'user'
                                    ? 'justify-end'
                                    : 'justify-start'
                                    }`}
                            >

                                {message.role === 'assistant' && (

                                    <div className="chat-ai-avatar flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white">
                                        <Bot size={22} />
                                    </div>

                                )}

                                <div
                                    className={`chat-message-card min-w-0 max-w-[85%] overflow-x-auto rounded-2xl p-4 ${message.role === 'user'
                                        ? 'bg-violet-600 text-white'
                                        : 'border border-slate-700 bg-slate-800 text-slate-200'
                                        }`}
                                >

                                    {message.role === 'assistant' ? (

                                        <>
                                            <VisualizationModeButtons
                                                active={responseMode}
                                                modes={['text', 'flow', 'mind', 'timeline', 'dashboard']}
                                                label="Choose a chat response view"
                                                onChange={mode => {
                                                    if (mode !== 'cards') {
                                                        setResponseModes(current => ({ ...current, [index]: mode }));
                                                    }
                                                }}
                                            />
                                            {responseMode === 'text'
                                                ? <MarkdownResponse markdown={message.content} />
                                                : <AIVisualization
                                                    result={message.content}
                                                    mode={responseMode}
                                                />}
                                        </>

                                    ) : (

                                        <p className="whitespace-pre-wrap break-words">
                                            {message.content}
                                        </p>

                                    )}

                                    {message.role === 'assistant' && (
                                        <ResultActions result={message.content} />
                                    )}

                                </div>

                                {message.role === 'user' && (

                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-700 text-white">
                                        <User size={22} />
                                    </div>

                                )}

                            </div>

                        )
                    })}

                    {loading && (
                        <div className="chat-typing">
                            <span className="chat-ai-avatar"><Bot size={19} /></span>
                            <AIProcessingLoader label="GradLaunch AI is thinking..." compact />
                        </div>
                    )}

                </div>

                {error && (

                    <div className="mt-4 rounded-xl bg-red-500/10 p-4 text-red-400">
                        {error}
                    </div>

                )}

                <div className="mt-6 flex items-end gap-3 border-t border-slate-800 pt-6">

                    <textarea
                        value={input}
                        onChange={event => setInput(event.target.value)}
                        placeholder="Ask anything about your career..."
                        aria-label="Your message"
                        maxLength={4000}
                        rows={2}
                        className="flex-1 resize-none rounded-xl border border-slate-700 bg-slate-950 p-4 text-white outline-none focus:border-violet-500"
                        onKeyDown={event => {

                            if (
                                event.key === 'Enter' &&
                                !event.shiftKey &&
                                !event.nativeEvent.isComposing
                            ) {
                                event.preventDefault();
                                handleSend(input);
                            }

                        }}
                    />

                    <button
                        onClick={() => handleSend(input)}
                        disabled={loading || !input.trim()}
                        aria-label="Send message"
                        className="rounded-xl bg-violet-600 p-4 text-white hover:bg-violet-500 disabled:opacity-50"
                    >
                        <Send size={24} />
                    </button>

                </div>

                <p className="mt-3 text-center text-xs text-slate-500">
                    Powered by UnoRouter AI. Avoid sharing personal
                    information. AI responses may contain mistakes.
                </p>

            </div>

        </div>

    );
}