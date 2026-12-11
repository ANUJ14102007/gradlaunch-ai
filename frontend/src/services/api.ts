const API_BASE_URL = (
    import.meta.env.VITE_API_BASE_URL ||
    'https://gradlaunch-ai-backend.onrender.com'
).replace(/\/+$/, '');

interface AIResponse {
    success?: boolean;
    result?: string;
    message?: string;
}

async function postAI(path: string, payload: object): Promise<string> {
    const accessCode = sessionStorage.getItem('demoAccessCode');
    const sendRequest = async (code?: string) => {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 60000);
        try {
            return await fetch(`${API_BASE_URL}/api/ai/${path}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(code ? { 'x-demo-access-code': code } : {})
                },
                body: JSON.stringify(payload),
                signal: controller.signal
            });
        } catch (error) {
            if (error instanceof DOMException && error.name === 'AbortError') {
                throw new Error('The AI service timed out. Please try again.');
            }
            throw new Error('Unable to reach the AI service. Check your connection and try again.');
        } finally {
            window.clearTimeout(timeoutId);
        }
    };

    let response = await sendRequest(accessCode || undefined);

    if (response.status === 401) {
        sessionStorage.removeItem('demoAccessCode');
        const code = window.prompt('Enter GradLaunch AI Demo Access Code');

        if (!code?.trim()) {
            throw new Error('Demo access code is required in protected mode.');
        }

        sessionStorage.setItem('demoAccessCode', code.trim());
        response = await sendRequest(code.trim());
        if (response.status === 401) {
            sessionStorage.removeItem('demoAccessCode');
        }
    }

    let data: AIResponse;
    try {
        data = await response.json() as AIResponse;
    } catch {
        throw new Error('The AI service returned an invalid response.');
    }

    if (!response.ok || !data.success || typeof data.result !== 'string') {
        throw new Error(data.message || 'Unable to complete the AI request.');
    }

    return data.result;
}

interface CareerProfile {
    education: string;
    skills: string;
    goal: string;
}

export async function generateCareerGuidance(
    profile: CareerProfile
): Promise<string> {
    return postAI('career', profile);
}

// Skill Gap Analyzer API

export async function analyzeSkillGap(data: {
    skills: string;
    targetRole: string;
}): Promise<string> {
    return postAI('skill-gap', data);
}

// Roadmap Generator API

export async function generateRoadmap(data: {
    careerGoal: string;
    currentLevel: string;
    duration: string;
    dailyHours: string;
}): Promise<string> {
    return postAI('roadmap', data);
}
// Resume Analyzer API

export async function analyzeResume(data: {
    resumeText: string;
    targetRole: string;
}): Promise<string> {
    return postAI('resume', data);
}

// Mock Interview API

export async function generateMockInterview(data: {
    targetRole: string;
    experienceLevel: string;
    interviewType: string;
}): Promise<string> {
    return postAI('interview', data);
}
// AI Chat Assistant API

export async function sendChatMessage(data: {
    message: string;
    history: {
        role: 'user' | 'assistant';
        content: string;
    }[];
}): Promise<string> {
    return postAI('chat', data);
}
