import { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        aria-label="Instalar aplicativo RH Olímpia"
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-teal-700/25 bg-teal-50 hover:bg-teal-100 text-teal-900 font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'w-full px-4 py-2.5 text-sm' : 'px-3 py-2 text-xs'
        }`}
      >
        <Download className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
        <span>Instalar App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            compact ? 'w-full px-4 py-2.5 text-sm' : 'px-3 py-2 text-xs'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
          <span>Instalar no iPhone</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          >
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl space-y-4 border border-slate-200">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                    <Smartphone className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 id="ios-install-title" className="font-display text-base font-bold text-slate-900">
                    Instalar no iPhone / iPad
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Fechar instruções"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="space-y-2 text-sm text-slate-600 leading-relaxed list-decimal pl-4">
                <li>
                  Toque no botão{' '}
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                    Compartilhar <Share className="w-3.5 h-3.5 inline" aria-hidden="true" />
                  </span>{' '}
                  na barra do Safari.
                </li>
                <li>
                  Role as opções para baixo e toque em{' '}
                  <strong className="text-slate-900">Adicionar à Tela de Início</strong>.
                </li>
                <li>
                  Toque em <strong className="text-slate-900">Adicionar</strong> para acessar como aplicativo.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 py-2.5 text-xs font-semibold text-white cursor-pointer"
              >
                Entendi
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
