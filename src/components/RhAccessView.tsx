import { useState } from 'react';
import type { User } from 'firebase/auth';
import { ArrowLeft, Building2, LogOut, PlusCircle, ShieldAlert, ShieldCheck } from 'lucide-react';
import { PORTAL_BRAND } from '../data/iquegamiStores';
import { CompanyRegistrationModal } from './CompanyRegistrationModal';

interface RhAccessViewProps {
  firebaseUser: User | null;
  authReady: boolean;
  isAdmin: boolean;
  onSignInGoogle: () => Promise<{ ok: boolean; error?: string }>;
  onSignOut: () => Promise<void>;
  onBackToPublic: () => void;
  onAuthEmployer?: (payload: {
    companyName: string;
    cnpj?: string;
    sector?: string;
    city?: string;
    contactName?: string;
    contactEmail: string;
    contactPhone?: string;
    description?: string;
    logoUrl?: string;
    profilePhotoUrl?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onCompanyRegistered?: () => void;
}

export function RhAccessView({
  firebaseUser,
  authReady,
  isAdmin,
  onSignInGoogle,
  onSignOut,
  onBackToPublic,
  onAuthEmployer,
  onCompanyRegistered,
}: RhAccessViewProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  const handleGoogleLogin = async () => {
    setError(null);
    setSubmitting(true);
    const res = await onSignInGoogle();
    setSubmitting(false);
    if (!res.ok && res.error) {
      setError(res.error);
    }
  };

  return (
    <section className="max-w-lg mx-auto px-4 sm:px-6 py-12 sm:py-14">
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
            <span>{PORTAL_BRAND.name} · Acesso Empresarial & RH</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Área da Empresa & RH
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Empresas cadastradas publicam vagas gratuitamente, recebem currículos organizados por
            etapa e gerenciam processos seletivos em tempo real.
          </p>
        </div>

        {!authReady ? (
          <div className="h-32 bg-slate-100 rounded-lg animate-pulse" />
        ) : firebaseUser && !isAdmin ? (
          <div className="space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 space-y-2">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold text-amber-950">
                    Conta sem vínculo empresarial ativo
                  </p>
                  <p className="text-xs text-amber-900 leading-relaxed">
                    Você entrou como <strong className="break-all">{firebaseUser.email}</strong>. Se
                    esta é uma conta de candidato, saia e entre com um e-mail Google exclusivo da
                    sua empresa.
                  </p>
                  <p className="text-xs text-amber-900 leading-relaxed">
                    Caso seja uma empresa nova usando um e-mail corporativo próprio, conclua o
                    cadastro clicando em <strong>Cadastrar minha empresa</strong> abaixo.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              {onAuthEmployer && (
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(true)}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Cadastrar minha empresa</span>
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
          <div className="space-y-5">
            <div className="space-y-3">
              <p className="text-xs text-slate-600 leading-relaxed">
                Já possui empresa cadastrada? Entre com a conta Google vinculada ao seu RH para
                acessar vagas e currículos imediatamente.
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
                {submitting ? 'Conectando...' : 'Entrar com Google (Empresa / RH)'}
              </button>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="flex items-start gap-2.5">
                <Building2 className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <h2 className="text-sm font-bold text-slate-900">
                    Primeira vez por aqui? Cadastre sua empresa
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Para obter acesso gratuito: informe os dados da empresa, vincule uma conta
                    Google corporativa (separada de contas de candidato) e comece a divulgar suas
                    vagas na hora.
                  </p>
                </div>
              </div>

              {onAuthEmployer && (
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(true)}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Cadastrar minha empresa</span>
                </button>
              )}
            </div>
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

      {onAuthEmployer && (
        <CompanyRegistrationModal
          open={showRegisterModal}
          firebaseUser={firebaseUser}
          onClose={() => setShowRegisterModal(false)}
          onAuthEmployer={onAuthEmployer}
          onSuccessRedirect={() => {
            setShowRegisterModal(false);
            onCompanyRegistered?.();
          }}
        />
      )}
    </section>
  );
}
