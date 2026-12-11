import { useEffect, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import {
    ArrowDown,
    ArrowLeft,
    ArrowRight,
    ArrowUp,
    Download,
    Maximize2,
    Minimize2,
    RotateCcw,
    Scan,
    ZoomIn,
    ZoomOut
} from 'lucide-react';

export type DiagramDirection = 'TD' | 'BT' | 'LR' | 'RL';

type DiagramNavigationProps = {
    children: ReactNode;
    containerRef: RefObject<HTMLDivElement | null>;
    className?: string;
    title?: string;
    directions?: DiagramDirection[];
    direction?: DiagramDirection;
    onDirectionChange?: (direction: DiagramDirection) => void;
    zoomPercent?: number;
    onMove?: (x: number, y: number) => void;
    onZoomIn?: () => void;
    onZoomOut?: () => void;
    onReset?: () => void;
    onFit?: () => void;
    svgRef?: RefObject<HTMLDivElement | null>;
    onDownloadPng?: () => void;
    onDownloadSvg?: () => void;
};

function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function DiagramNavigation({
    children,
    containerRef,
    className,
    title,
    directions,
    direction,
    onDirectionChange,
    zoomPercent,
    onMove,
    onZoomIn,
    onZoomOut,
    onReset,
    onFit,
    svgRef,
    onDownloadPng,
    onDownloadSvg
}: DiagramNavigationProps) {
    const [fullscreen, setFullscreen] = useState(false);
    const [exportOpen, setExportOpen] = useState(false);
    const exportRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const onFullscreenChange = () => setFullscreen(document.fullscreenElement === containerRef.current);
        document.addEventListener('fullscreenchange', onFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
    }, [containerRef]);

    useEffect(() => {
        const closeExport = (event: PointerEvent) => {
            if (!exportRef.current?.contains(event.target as Node)) setExportOpen(false);
        };
        document.addEventListener('pointerdown', closeExport);
        return () => document.removeEventListener('pointerdown', closeExport);
    }, []);

    function toggleFullscreen() {
        if (document.fullscreenElement) void document.exitFullscreen();
        else void containerRef.current?.requestFullscreen();
    }

    function getSvgMarkup(): string | null {
        const svg = svgRef?.current?.querySelector('svg');
        if (!svg) return null;
        return new XMLSerializer().serializeToString(svg);
    }

    function downloadSvg() {
        if (onDownloadSvg) {
            onDownloadSvg();
            setExportOpen(false);
            return;
        }
        const markup = getSvgMarkup();
        if (!markup) return;
        downloadBlob(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }), 'gradlaunch-diagram.svg');
        setExportOpen(false);
    }

    function downloadPng() {
        if (onDownloadPng) {
            onDownloadPng();
            setExportOpen(false);
            return;
        }
        const markup = getSvgMarkup();
        if (!markup) return;
        const svgBlob = new Blob([markup], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);
        const image = new Image();
        image.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1200, image.naturalWidth * 2);
            canvas.height = Math.max(800, image.naturalHeight * 2);
            const context = canvas.getContext('2d');
            if (!context) {
                URL.revokeObjectURL(url);
                return;
            }
            context.fillStyle = '#080c1a';
            context.fillRect(0, 0, canvas.width, canvas.height);
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            canvas.toBlob(blob => {
                if (blob) downloadBlob(blob, 'gradlaunch-diagram.png');
            }, 'image/png');
            URL.revokeObjectURL(url);
        };
        image.src = url;
        setExportOpen(false);
    }

    return (
        <div className={`diagram-navigation-root${className ? ` ${className}` : ''}${fullscreen ? ' is-fullscreen' : ''}`} ref={containerRef}>
            <div className="diagram-navigation-toolbar" role="toolbar" aria-label={title ? `${title} navigation` : 'Diagram navigation'}>
                {title && <span className="diagram-toolbar-title">{title}</span>}
                {directions && onDirectionChange && (
                    <label className="diagram-direction-control" title="Flowchart direction">
                        <span>Direction</span>
                        <select
                            value={direction}
                            onChange={event => onDirectionChange(event.target.value as DiagramDirection)}
                            aria-label="Diagram direction"
                        >
                            {directions.map(option => (
                                <option key={option} value={option}>
                                    {option === 'TD' ? 'Top to Bottom'
                                        : option === 'BT' ? 'Bottom to Top'
                                            : option === 'LR' ? 'Left to Right'
                                                : 'Right to Left'}
                                </option>
                            ))}
                        </select>
                    </label>
                )}
                <div className="diagram-control-group" aria-label="Pan and zoom controls">
                    <button type="button" title="Move Up" aria-label="Move Up" onClick={() => onMove?.(0, -80)}><ArrowUp /></button>
                    <button type="button" title="Move Down" aria-label="Move Down" onClick={() => onMove?.(0, 80)}><ArrowDown /></button>
                    <button type="button" title="Move Left" aria-label="Move Left" onClick={() => onMove?.(-80, 0)}><ArrowLeft /></button>
                    <button type="button" title="Move Right" aria-label="Move Right" onClick={() => onMove?.(80, 0)}><ArrowRight /></button>
                    <button type="button" title="Zoom In" aria-label="Zoom In" onClick={onZoomIn}><ZoomIn /></button>
                    <button type="button" title="Zoom Out" aria-label="Zoom Out" onClick={onZoomOut}><ZoomOut /></button>
                    {typeof zoomPercent === 'number' && <span className="diagram-zoom-value" aria-live="polite">{Math.round(zoomPercent)}%</span>}
                    <button type="button" title="Reset View" aria-label="Reset View" onClick={onReset}><RotateCcw /></button>
                    <button type="button" title="Fit to Screen" aria-label="Fit to Screen" onClick={onFit}><Scan /></button>
                    <button type="button" title={fullscreen ? 'Exit Full Screen' : 'Full Screen'} aria-label={fullscreen ? 'Exit Full Screen' : 'Full Screen'} onClick={toggleFullscreen}>
                        {fullscreen ? <Minimize2 /> : <Maximize2 />}
                    </button>
                </div>
                {(svgRef || onDownloadPng || onDownloadSvg) && (
                    <div className="diagram-export-wrap" ref={exportRef}>
                        <button type="button" title="Download Diagram" aria-label="Download Diagram" aria-expanded={exportOpen} onClick={() => setExportOpen(open => !open)}>
                            <Download />
                        </button>
                        {exportOpen && (
                            <div className="diagram-export-menu">
                                <button type="button" onClick={downloadPng}>PNG</button>
                                <button type="button" onClick={downloadSvg}>SVG</button>
                            </div>
                        )}
                    </div>
                )}
            </div>
            {children}
        </div>
    );
}
