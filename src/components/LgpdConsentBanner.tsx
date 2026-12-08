import { useEffect, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';

export const LGPD_CONSENT_STORAGE_KEY = 'rholimpia_lgpd_consent_v1';

export type LgpdConsentChoice = 'all' | 'essential';

interface StoredConsent {
  choice: LgpdConsentChoice;
  updatedAt: string;
}

interface LgpdConsentBannerProps {
  forceOpen?: boolean;
  onCloseForceOpen?: () => void;
  onOpenPrivacy: () => void;
}

function readStoredConsent(): StoredConsent | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LGPD_CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredConsent>;
    if (parsed.choice === 'all' || parsed.choice === 'essential') {
      return {
        choice: parsed.choice,
        updatedAt: String(parsed.updatedAt || ''),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function LgpdConsentBanner({
  forceOpen = false,
  onCloseForceOpen,
  onOpenPrivacy,
}: LgpdConsentBannerProps) {
  const [visible, setVisible] = useState<boolean>(() => readStoredConsent() === null);

  useEffect(() => {
    if (forceOpen) {
      setVisible(true);
    }
  }, [forceOpen]);

  if (!visible) return null;

  const saveConsent = (choice: LgpdConsentChoice) => {
    try {
      const payload: StoredConsent = {
        choice,
        updatedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(LGPD_CONSENT_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota or private browsing errors
    }
    setVisible(false);
    onCloseForceOpen?.();
  };

  return (
    <aside
      aria-label="Aviso de privacidade e cookies"
      className="fixed bottom-16 md:bottom-4 right-3 left-3 md:left-auto md:max-w-md z-40 bg-white border border-slate-200 rounded-2xl shadow-xl p-4 sm:p-5 print:hidden"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="font-display text-sm font-bold text-slate-900">
              Privacidade e Cookies (LGPD)
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Utilizamos cookies essenciais para autenticação e recursos de navegação, além de
              cookies de medição e publicidade (Google AdSense). Você pode aceitar todos ou manter
              apenas os essenciais, conforme nossa{' '}
              <a
                href="/privacidade"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenPrivacy();
                }}
                className="font-semibold text-teal-800 underline hover:text-teal-950"
              >
                Política de Privacidade
              </a>
              .
            </p>
          </div>
        </div>
        {forceOpen && (
          <button
            type="button"
            onClick={() => {
              setVisible(false);
              onCloseForceOpen?.();
            }}
            aria-label="Fechar preferências de cookies"
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => saveConsent('essential')}
          className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
        >
          Apenas essenciais
        </button>
        <button
          type="button"
          onClick={() => saveConsent('all')}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#0d5c75] hover:bg-[#09485c] rounded-lg transition-colors cursor-pointer"
        >
          Aceitar todos
        </button>
      </div>
    </aside>
  );
}
