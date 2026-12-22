import { Component, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected runtime error.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('NEXO Signal render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full flex items-center justify-center bg-[#050203] text-[#f7f4f4] p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#ff242c]/45 bg-[#0c0405] p-6 text-center shadow-[0_16px_40px_rgba(0,0,0,0.85)]">
            <h1 className="text-lg font-extrabold text-white">Unable to Load NEXO Signal</h1>
            <p className="mt-2 text-xs text-white/75 break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 min-h-[42px] px-5 rounded-xl bg-gradient-to-r from-[#9e040e] via-[#e00818] to-[#ff242c] border border-[#ff7070]/60 text-white text-sm font-bold cursor-pointer"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

declare global {
  interface Window {
    __nexoBootTimer?: number;
  }
}

if (typeof window.__nexoBootTimer === 'number') {
  window.clearTimeout(window.__nexoBootTimer);
  window.__nexoBootTimer = undefined;
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>,
  );
}

if (
  import.meta.env.PROD &&
  'serviceWorker' in navigator &&
  (window.location.protocol === 'https:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1')
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
      // Ignore SW registration failures on restricted hosts or offline previews.
    });
  });
}
