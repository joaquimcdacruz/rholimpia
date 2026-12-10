import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let friendly = 'Ocorreu um erro inesperado ao sincronizar com o banco na nuvem.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed?.error) {
        friendly = parsed.error;
      }
    } catch {
      if (error.message) {
        friendly = error.message;
      }
    }
    return { hasError: true, message: friendly };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Portal ErrorBoundary:', error, info);
  }

  handleHardReload = async () => {
    try {
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map((reg) => reg.unregister()));
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch {
      // ignore cleanup failures
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
          <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
              <a href="/" className="font-display font-extrabold text-lg text-slate-900">
                RH Olímpia
              </a>
              <nav aria-label="Navegação de recuperação" className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-700">
                <a href="/" className="hover:text-teal-700">Início</a>
                <a href="/vagas" className="hover:text-teal-700">Vagas</a>
                <a href="/empresas" className="hover:text-teal-700">Empresas</a>
                <a href="/blog" className="hover:text-teal-700">Blog</a>
                <a href="/fale-conosco" className="hover:text-teal-700">Fale Conosco</a>
              </nav>
            </div>
          </header>
          <main className="flex-1 flex items-center justify-center p-6">
            <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-4 shadow-sm">
              <h1 className="font-display text-xl font-bold text-slate-900">
                Algo interrompeu o carregamento desta página
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">{this.state.message}</p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    void this.handleHardReload();
                  }}
                  className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl cursor-pointer transition-colors"
                >
                  Recarregar página
                </button>
                <a
                  href="/"
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-xl transition-colors"
                >
                  Voltar ao início
                </a>
              </div>
            </div>
          </main>
        </div>
      );
    }
    return this.props.children;
  }
}
