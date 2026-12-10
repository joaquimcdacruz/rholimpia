import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

async function recoverFromBrokenAssets() {
  try {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister().catch(() => false)));
    }
    if ('caches' in window) {
      const names = await caches.keys();
      await Promise.all(names.map((name) => caches.delete(name).catch(() => false)));
    }
  } catch {
    // ignore SW cleanup errors
  }
  try {
    const key = 'rholimpia_preload_reload';
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, '1');
      window.location.reload();
    }
  } catch {
    window.location.reload();
  }
}

window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  void recoverFromBrokenAssets();
});

// Catch fatal <script> / stylesheet chunk load failures caused by stale caches
window.addEventListener(
  'error',
  (event) => {
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'SCRIPT' || target.tagName === 'LINK') &&
      ((target as HTMLScriptElement).src?.includes('/assets/') ||
        (target as HTMLLinkElement).href?.includes('/assets/'))
    ) {
      void recoverFromBrokenAssets();
    }
  },
  true
);

window.addEventListener('unhandledrejection', (event) => {
  if (
    event.reason?.name === 'AbortError' ||
    String(event.reason?.message ?? '').includes('aborted')
  ) {
    event.preventDefault();
  }
});

const rootEl = document.getElementById('root');
if (rootEl) {
  try {
    createRoot(rootEl).render(
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    );
  } catch {
    rootEl.innerHTML = `
      <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;font-family:sans-serif;background:#f8fafc;color:#0f172a;">
        <div style="max-width:440px;width:100%;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;text-align:center;">
          <h1 style="font-size:20px;font-weight:700;margin:0 0 8px;">RH Olímpia</h1>
          <p style="font-size:14px;color:#475569;margin:0 0 16px;">Não foi possível carregar esta página no momento. Atualize para tentar novamente.</p>
          <a href="/" style="display:inline-block;padding:10px 18px;background:#0d5c75;color:#fff;border-radius:10px;text-decoration:none;font-weight:600;font-size:14px;">Recarregar portal</a>
        </div>
      </div>
    `;
  }
}
