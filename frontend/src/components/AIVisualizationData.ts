export type ResponseSection = {
    title: string;
    body: string;
};

export type VisualizationMode = 'text' | 'cards' | 'flow' | 'mind' | 'timeline' | 'dashboard';

export const visualizationModes: { id: VisualizationMode; label: string }[] = [
    { id: 'text', label: 'Detailed text' },
    { id: 'cards', label: '3D cards' },
    { id: 'flow', label: 'Flowchart' },
    { id: 'mind', label: 'Mind map' },
    { id: 'timeline', label: 'Timeline' },
    { id: 'dashboard', label: 'Dashboard' }
];

export function splitResponseSections(markdown: string): ResponseSection[] {
    const sections: ResponseSection[] = [];
    let currentTitle = '';
    let currentBody: string[] = [];
    let fence: string | null = null;

    const flush = () => {
        const body = currentBody.join('\n').trim();
        if (currentTitle || body) {
            sections.push({ title: currentTitle || 'Result details', body });
        }
        currentBody = [];
    };

    for (const line of markdown.split('\n')) {
        const trimmed = line.trim();
        const fenceMatch = trimmed.match(/^(```+|~~~+)/);

        if (fenceMatch) {
            if (!fence) fence = fenceMatch[1][0];
            else if (fence === fenceMatch[1][0]) fence = null;
        }

        const heading = !fence && line.match(/^#{1,3}\s+(.+?)\s*#*\s*$/);
        if (heading) {
            flush();
            currentTitle = heading[1].trim();
            continue;
        }

        currentBody.push(line);
    }

    flush();
    return sections.length ? sections : [{ title: 'AI response', body: markdown.trim() }];
}
