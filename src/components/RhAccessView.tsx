import { useState } from 'react';
import type { User } from 'firebase/auth';
import { ArrowLeft, Building2, Check, Copy, LogOut, ShieldAlert, ShieldCheck } from 'lucide-react';
import { PORTAL_BRAND } from '../data/iquegamiStores';

interface RhAccessViewProps {
  firebaseUser: User | null;
  authReady: boolean;
  isAdmin: boolean;
  onSignInGoogle: () => Promise<{ ok: boolean; error?: string }>;
  onSignOut: () => Promise<void>;
  onBackToPublic: () => void;
  onRegisterCompany?: () => void;
}

export function RhAccessView({
  firebaseUser,
  authReady,
  isAdmin,
  onSignInGoogle,
  onSignOut,
  onBackToPublic,
  onRegisterCompany,
}: RhAccessViewProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedUid, setCopiedUid] = useState(false);

  const handleGoogleLogin = async () => {
    setError(null);
    setSubmitting(true);
    const res = await onSignInGoogle();
    setSubmitting(false);
    if (!res.ok && res.error) {
      setError(res.error);
    }
  };

  const handleCopyUid = async () => {
    if (!firebaseUser) return;
    try {
      await navigator.clipboard.writeText(firebaseUser.uid);
      setCopiedUid(true);
      setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  return (
    <section className="max-w-md mx-auto px-4 sm:px-6 py-14">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="space-y-3 pb-5 border-b border-slate-200">
          <div className="inline-flex items-center justify-center h-12 w-[148px] overflow-hidden">
            <img
              src={PORTAL_BRAND.logoPath}
              alt={PORTAL_BRAND.name}
              referrerPolicy="no-referrer"
              className="h-full max-w-none w-auto object-contain"
            />
          </div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-800">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>{PORTAL_BRAND.name} · Painel Admin & Empresas</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Acesso Admin & RH
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Área exclusiva do administrador do portal e das empresas cadastradas para publicação de
            vagas, triagem de candidatos e gestão do banco de currículos.
          </p>
        </div>

        {!authReady ? (
          <div className="h-32 bg-slate-100 rounded-lg animate-pulse" />
        ) : firebaseUser && !isAdmin ? (
          <div className="space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 space-y-2">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-amber-950">
                    Conta ainda não vinculada a uma empresa ou RH
                  </p>
                  <p className="text-xs text-amber-900 leading-relaxed">
                    Você entrou como <strong className="break-all">{firebaseUser.email}</strong>. Se você representa uma
                    empresa, clique em <strong>Cadastrar Minha Empresa / RH</strong> abaixo para
                    criar seu painel isolado. Para acesso administrativo global, peça autorização ao
                    administrador do portal informando seu UID.
                  </p>
                </div>
              </div>
              <div className="pt-2 border-t border-amber-200/80">
                <p className="text-[11px] font-medium text-amber-900 mb-1">
                  Seu código de usuário (UID):
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-[11px] font-mono bg-white border border-amber-200 rounded px-2.5 py-1.5 text-slate-800 truncate">
                    {firebaseUser.uid}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyUid}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white border border-amber-300 rounded text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer shrink-0"
                  >
                    {copiedUid ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              {onRegisterCompany && (
                <button
                  type="button"
                  onClick={onRegisterCompany}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer shadow-sm"
                >
                  <Building2 className="w-4 h-4" />
                  <span>Cadastrar Minha Empresa / RH</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={submitting}
                className="w-full min-h-[44px] px-4 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {submitting ? 'Conectando...' : 'Trocar conta Google'}
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Sair desta conta</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              Entre com a conta Google autorizada do RH para sincronizar vagas, currículos e
              avaliações em tempo real entre computador e celular.
            </p>

            {error && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={submitting}
              className="w-full min-h-[44px] px-4 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              {submitting ? 'Conectando...' : 'Entrar com Google (Área RH)'}
            </button>
          </div>
        )}

        <div className="pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onBackToPublic}
            className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Voltar ao Portal de Candidatos</span>
          </button>
        </div>
      </div>
    </section>
  );
}
