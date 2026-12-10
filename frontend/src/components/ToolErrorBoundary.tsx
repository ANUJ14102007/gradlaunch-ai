import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { RefreshCw, TriangleAlert } from 'lucide-react';

type ToolErrorBoundaryProps = {
    children: ReactNode;
};

type ToolErrorBoundaryState = {
    hasError: boolean;
};

export default class ToolErrorBoundary extends Component<ToolErrorBoundaryProps, ToolErrorBoundaryState> {
    state: ToolErrorBoundaryState = { hasError: false };

    static getDerivedStateFromError(): ToolErrorBoundaryState {
        return { hasError: true };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Career tool failed to load or render.', error, errorInfo.componentStack);
    }

    render() {
        if (this.state.hasError) {
            return (
                <section className="tool-load-error" role="alert">
                    <TriangleAlert size={20} />
                    <div>
                        <strong>This workspace could not be loaded.</strong>
                        <p>Reload the page to retry loading this tool and its visualizations.</p>
                    </div>
                    <button type="button" onClick={() => window.location.reload()}>
                        <RefreshCw size={14} /> Reload
                    </button>
                </section>
            );
        }

        return this.props.children;
    }
}
