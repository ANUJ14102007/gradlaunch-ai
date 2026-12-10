function getDemoAccessCode(): string {
    const savedCode = sessionStorage.getItem('demoAccessCode');

    if (savedCode) {
        return savedCode;
    }

    const code = window.prompt('Enter GradLaunch AI Demo Access Code');

    if (!code?.trim()) {
        throw new Error('Demo access code is required.');
    }

    sessionStorage.setItem('demoAccessCode', code.trim());

    return code.trim();
} interface CareerProfile {
    education: string;
    skills: string;
    goal: string;
}

export async function generateCareerGuidance(
    profile: CareerProfile
): Promise<string> {
    const response = await fetch(
        'https://gradlaunch-ai-backend.onrender.com/api/ai/career',
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-demo-access-code': getDemoAccessCode()
            },
            body: JSON.stringify(profile)
        }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(
            data.message || 'Unable to generate career guidance.'
        );
    }

    return data.result;
}

// Skill Gap Analyzer API

export async function analyzeSkillGap(data: {
    skills: string;
    targetRole: string;
}): Promise<string> {

    const response = await fetch(
        'https://gradlaunch-ai-backend.onrender.com/api/ai/skill-gap',
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-demo-access-code': getDemoAccessCode()
            },
            body: JSON.stringify(data)
        }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.message || 'Unable to analyze skill gap.'
        );
    }

    return result.result;
}

// Roadmap Generator API

export async function generateRoadmap(data: {
    careerGoal: string;
    currentLevel: string;
    duration: string;
    dailyHours: string;
}): Promise<string> {

    const response = await fetch(
        'https://gradlaunch-ai-backend.onrender.com/api/ai/roadmap',
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-demo-access-code': getDemoAccessCode()
            },
            body: JSON.stringify(data)
        }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.message || 'Unable to generate roadmap.'
        );
    }

    return result.result;
}
// Resume Analyzer API

export async function analyzeResume(data: {
    resumeText: string;
    targetRole: string;
}): Promise<string> {

    const response = await fetch(
        'https://gradlaunch-ai-backend.onrender.com/api/ai/resume',
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-demo-access-code': getDemoAccessCode()
            },
            body: JSON.stringify(data)
        }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.message || 'Unable to analyze resume.'
        );
    }

    return result.result;
}

// Mock Interview API

export async function generateMockInterview(data: {
    targetRole: string;
    experienceLevel: string;
    interviewType: string;
}): Promise<string> {

    const response = await fetch(
        'https://gradlaunch-ai-backend.onrender.com/api/ai/interview',
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-demo-access-code': getDemoAccessCode()
            },
            body: JSON.stringify(data)
        }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.message || 'Unable to generate mock interview.'
        );
    }

    return result.result;
}
// AI Chat Assistant API

export async function sendChatMessage(data: {
    message: string;
    history: {
        role: 'user' | 'assistant';
        content: string;
    }[];
}): Promise<string> {

    const response = await fetch(
        'https://gradlaunch-ai-backend.onrender.com/api/ai/chat',
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-demo-access-code': getDemoAccessCode()
            },
            body: JSON.stringify(data)
        }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.message || 'Unable to generate AI response.'
        );
    }

    return result.result;
}
