import { useEffect, useState } from 'react';
import {
  Bell,
  Bookmark,
  Building2,
  CheckCheck,
  CheckCircle2,
  Lock,
  LogIn,
  LogOut,
  MessageCircle,
  Trash2,
} from 'lucide-react';
import type {
  Application,
  CandidateProfile,
  Job,
  JobCategory,
  NotificationRecord,
} from '../types';
import {
  CATEGORY_OPTIONS,
  CITY_OPTIONS,
  formatDateTimePtBr,
  formatShortDate,
  getApplicationStatusMeta,
  getChannelStatusMeta,
  getJobStatusMeta,
} from '../utils/formatters';
import { RecommendationsBanner } from './RecommendationsBanner';
import { ShareJobButton } from './ShareJobButton';

interface CandidateAreaViewProps {
  candidate: CandidateProfile | null;
  isCompanyOnly?: boolean;
  onGoToCompanyArea?: () => void;
  applications: Application[];
  jobs: Job[];
  resumesCount?: number;
  notifications?: NotificationRecord[];
  initialSubTab?: 'candidaturas' | 'salvas' | 'notificacoes' | 'preferencias';
  onMarkNotificationRead?: (id: string) => Promise<void>;
  onMarkAllNotificationsRead?: () => Promise<void>;
  onDeleteNotification?: (id: string) => Promise<void>;
  onSignInGoogle: () => Promise<{ ok: boolean; error?: string }>;
  onSaveProfile: (
    profile: Omit<CandidateProfile, 'id' | 'updatedAt'>
  ) => Promise<{ ok: boolean; error?: string }>;
  onWithdrawApplication: (applicationId: string) => Promise<void>;
  onToggleSaveJob: (jobId: string) => Promise<void>;
  onApplySavedJob: (job: Job) => Promise<{ ok: boolean; error?: string }>;
  onExploreJobs: () => void;
  onOpenResumeControl: () => void;
  onLogoutCandidate?: () => void;
}

export function CandidateAreaView({
  candidate,
  isCompanyOnly = false,
  onGoToCompanyArea,
  applications,
  jobs,
  resumesCount = 0,
  notifications = [],
  initialSubTab = 'candidaturas',
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onDeleteNotification,
  onSignInGoogle,
  onSaveProfile,
  onWithdrawApplication,
  onToggleSaveJob,
  onApplySavedJob,
  onExploreJobs,
  onOpenResumeControl,
  onLogoutCandidate,
}: CandidateAreaViewProps) {
  const [subTab, setSubTab] = useState<'candidaturas' | 'salvas' | 'notificacoes' | 'preferencias'>(
    initialSubTab
  );
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Preferences form
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Olímpia');
  const [neighborhood, setNeighborhood] = useState('');
  const [desiredRole, setDesiredRole] = useState('');
  const [availability, setAvailability] = useState('Imediata');
  const [alertActive, setAlertActive] = useState(true);
  const [alertCategories, setAlertCategories] = useState<JobCategory[]>([]);
  const [notifyWhatsapp, setNotifyWhatsapp] = useState(true);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [prefsMsg, setPrefsMsg] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    if (candidate) {
      setFullName(candidate.fullName);
      setEmail(candidate.email);
      setPhone(candidate.phone);
      setCity(candidate.city);
      setNeighborhood(candidate.neighborhood);
      setDesiredRole(candidate.desiredRole);
      setAvailability(candidate.availability);
      setAlertActive(candidate.alertActive ?? true);
      setAlertCategories(candidate.alertCategories ?? []);
      setNotifyWhatsapp(candidate.notifyWhatsapp !== false);
    }
  }, [candidate]);

  const myApplications = candidate ? applications : [];
  const savedJobs = jobs.filter((job) => candidate?.savedJobIds?.includes(job.id));

  const interviewsCount = myApplications.filter(
    (a) => a.status === 'Entrevista' || a.status === 'Selecionado'
  ).length;

  const handleGoogleAuth = async () => {
    setAuthBusy(true);
    setAuthError(null);
    const res = await onSignInGoogle();
    setAuthBusy(false);
    if (!res.ok && res.error) {
      setAuthError(res.error);
    }
  };

  const handleToggleAlertCategory = (cat: JobCategory) => {
    setAlertCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidate) return;
    setSavingPrefs(true);
    setPrefsMsg(null);

    const res = await onSaveProfile({
      fullName,
      email,
      phone,
      city,
      neighborhood,
      desiredRole,
      experienceLevel: candidate.experienceLevel || 'A informar',
      summary: candidate.summary || '',
      skills: candidate.skills || [],
      experiences: candidate.experiences || [],
      education: candidate.education || [],
      availability,
      hasDriversLicense: candidate.hasDriversLicense || 'Não possui',
      savedJobIds: candidate.savedJobIds || [],
      alertActive,
      alertCategories,
      notifyEmail: false,
      notifyWhatsapp,
    });
    setSavingPrefs(false);
    setPrefsMsg(
      res.ok ? 'Preferências e alertas atualizados.' : res.error || 'Erro ao salvar.'
    );
  };

  const handleQuickApplySaved = async (job: Job) => {
    setActionFeedback(null);
    if (resumesCount === 0) {
      setActionFeedback(
        'Cadastre e salve seu currículo antes de enviar sua candidatura para esta vaga.'
      );
      return;
    }
    const res = await onApplySavedJob(job);
    if (res.ok) {
      setActionFeedback(`Candidatura enviada para "${job.title}".`);
    } else {
      setActionFeedback(res.error || 'Não foi possível enviar a candidatura.');
    }
  };

  if (isCompanyOnly) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5 text-center">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-teal-700">Área exclusiva de candidatos</p>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Conta empresarial conectada
            </h1>
            <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
              Empresas cadastradas não possuem currículo ou área de candidaturas. Utilize a Área
              da Empresa apenas para anunciar e gerenciar suas vagas.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {onGoToCompanyArea && (
              <button
                type="button"
                onClick={onGoToCompanyArea}
                className="inline-flex items-center gap-2 px-5 min-h-[44px] bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                <Building2 className="w-4 h-4" aria-hidden="true" />
                <span>Ir para Área da Empresa</span>
              </button>
            )}
            <button
              type="button"
              onClick={onExploreJobs}
              className="px-5 min-h-[44px] border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Ver Mural de Vagas
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
      {/* Top Area Header + Account Control */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1 min-w-0">
          <p className="text-xs font-semibold text-red-700">Área do Candidato</p>
          <h1 className="font-display text-xl sm:text-3xl font-bold text-slate-900 tracking-tight break-words">
            {candidate ? `Olá, ${candidate.fullName}` : 'Acesso do Candidato'}
          </h1>
          {candidate ? (
            <p className="text-xs sm:text-sm text-slate-600 break-words">
              <span className="break-all">{candidate.email}</span> · {candidate.city}, SP ·{' '}
              {candidate.desiredRole || 'Objetivo profissional não definido'}
            </p>
          ) : (
            <p className="text-sm text-slate-600">
              Entre com sua conta Google para manter seu currículo e suas candidaturas acessíveis em
              qualquer navegador ou dispositivo.
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenResumeControl}
            className="w-full sm:w-auto px-4 min-h-[44px] bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Controle de Currículo
          </button>
          {candidate ? (
            <div className="grid grid-cols-2 sm:flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={authBusy}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[44px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Trocar conta</span>
              </button>
              {onLogoutCandidate && (
                <button
                  type="button"
                  onClick={onLogoutCandidate}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[44px] border border-slate-200 bg-white hover:bg-red-50 hover:text-red-700 hover:border-red-200 text-slate-600 text-xs sm:text-sm font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Sair</span>
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={authBusy}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 min-h-[44px] bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>{authBusy ? 'Conectando...' : 'Entrar / Cadastrar com Google'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Sign-In Card when unauthenticated */}
      {!candidate && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-slate-900">
              Acesse sua conta em qualquer celular ou navegador
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
              Seu cadastro e currículo ficam armazenados na nuvem vinculados à sua conta Google. Ao
              trocar de navegador ou dispositivo, basta entrar novamente para ver todos os seus dados.
            </p>
            {authError && (
              <p role="alert" className="text-xs font-medium text-red-700 pt-1">
                {authError}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleGoogleAuth}
            disabled={authBusy}
            className="px-5 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {authBusy ? 'Conectando...' : 'Entrar / Cadastrar com Google'}
          </button>
        </div>
      )}

      {/* Candidate KPI Row */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div>
          <p className="text-xs text-slate-500">Candidaturas enviadas</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
            {myApplications.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Entrevistas / Seleções</p>
          <p className="font-mono text-2xl font-semibold text-red-700 tabular-nums mt-1">
            {interviewsCount}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Vagas salvas</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
            {savedJobs.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Alertas de vagas</p>
          <p className="font-mono text-base font-semibold text-slate-900 mt-1.5">
            {alertActive ? 'Ativos' : 'Pausados'}
          </p>
        </div>
      </div>

      {/* Resume Onboarding or Quick Edit Prompt */}
      {candidate && resumesCount === 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-sm font-bold text-slate-900">
              Complete seu cadastro criando seu currículo digital
            </h2>
            <p className="text-xs text-slate-600">
              Seu currículo fica protegido e visível apenas para você e para as empresas para as
              quais você enviar candidatura com 1 clique.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenResumeControl}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            Criar meu currículo
          </button>
        </div>
      )}

      {candidate && resumesCount > 0 && (
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="font-display text-sm font-bold text-slate-900">
              Seu currículo digital está ativo ({resumesCount}{' '}
              {resumesCount === 1 ? 'versão salva' : 'versões salvas'})
            </h2>
            <p className="text-xs text-slate-600">
              Apenas você tem acesso ao seu currículo; somente as empresas que receberem suas
              candidaturas podem visualizá-lo.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenResumeControl}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            Editar meu currículo
          </button>
        </div>
      )}

      {/* Candidate Segmented Control Tabs (2x2 on mobile so nothing clips, inline bar on sm+) */}
      <div className="grid grid-cols-2 sm:inline-flex items-center gap-1.5 sm:gap-1 p-1.5 sm:p-1 bg-slate-200/70 rounded-xl w-full sm:w-auto">
        <button
          type="button"
          onClick={() => setSubTab('candidaturas')}
          className={`px-3 sm:px-4 min-h-[44px] sm:min-h-0 sm:py-2 text-xs sm:text-sm font-medium rounded-lg sm:rounded-md transition-colors whitespace-nowrap text-center cursor-pointer ${
            subTab === 'candidaturas'
              ? 'bg-white text-slate-900 shadow-sm font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Candidaturas ({myApplications.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('salvas')}
          className={`px-3 sm:px-4 min-h-[44px] sm:min-h-0 sm:py-2 text-xs sm:text-sm font-medium rounded-lg sm:rounded-md transition-colors whitespace-nowrap text-center cursor-pointer ${
            subTab === 'salvas'
              ? 'bg-white text-slate-900 shadow-sm font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Salvas ({savedJobs.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('notificacoes')}
          className={`px-3 sm:px-4 min-h-[44px] sm:min-h-0 sm:py-2 text-xs sm:text-sm font-medium rounded-lg sm:rounded-md transition-colors whitespace-nowrap text-center cursor-pointer ${
            subTab === 'notificacoes'
              ? 'bg-white text-slate-900 shadow-sm font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Notificações ({notifications.filter((n) => !n.read).length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('preferencias')}
          className={`px-3 sm:px-4 min-h-[44px] sm:min-h-0 sm:py-2 text-xs sm:text-sm font-medium rounded-lg sm:rounded-md transition-colors whitespace-nowrap text-center cursor-pointer ${
            subTab === 'preferencias'
              ? 'bg-white text-slate-900 shadow-sm font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Conta e Alertas
        </button>
      </div>

      {actionFeedback && (
        <p role="status" className="text-sm font-medium text-red-800">
          {actionFeedback}
        </p>
      )}

      {/* Sub-tab 1: My Applications */}
      {subTab === 'candidaturas' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Acompanhamento de Processos Seletivos
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Veja o retorno do RH ou cancele uma candidatura enviada.
              </p>
            </div>
            <button
              type="button"
              onClick={onExploreJobs}
              className="text-xs font-semibold text-red-700 hover:text-red-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Explorar novas vagas
            </button>
          </div>

          {myApplications.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm font-medium text-slate-800">
                {candidate
                  ? 'Você ainda não se candidatou a nenhuma vaga com esta conta.'
                  : 'Entre com sua conta Google para visualizar suas candidaturas enviadas.'}
              </p>
              <button
                type="button"
                onClick={candidate ? onExploreJobs : handleGoogleAuth}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {candidate ? 'Ir para o mural de vagas' : 'Entrar com Google'}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {myApplications.map((app) => {
                const statusMeta = getApplicationStatusMeta(app.status);
                return (
                  <div
                    key={app.id}
                    className="py-5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {app.jobTitle}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                        <span className="font-medium text-slate-800">{app.companyName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          Enviada em {formatShortDate(app.appliedAt)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={statusMeta.textClass}>{statusMeta.label}</span>
                      </div>
                      {app.status !== 'Não selecionado' && (
                        <div className="flex items-center gap-1.5 pt-1 text-[11px] text-slate-500">
                          {(['Recebido', 'Em análise', 'Entrevista', 'Selecionado'] as const).map(
                            (step, idx, arr) => {
                              const stepOrder = [
                                'Recebido',
                                'Em análise',
                                'Entrevista',
                                'Selecionado',
                              ];
                              const currentIdx = stepOrder.indexOf(app.status);
                              const reached = currentIdx >= idx;
                              return (
                                <span key={step} className="inline-flex items-center gap-1.5">
                                  <span
                                    className={
                                      reached ? 'text-red-700 font-semibold' : 'text-slate-400'
                                    }
                                  >
                                    {step}
                                  </span>
                                  {idx < arr.length - 1 && (
                                    <span aria-hidden="true" className="text-slate-300">
                                      →
                                    </span>
                                  )}
                                </span>
                              );
                            }
                          )}
                        </div>
                      )}
                      {app.recruiterNote && (
                        <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 mt-2 max-w-2xl">
                          Retorno do RH: {app.recruiterNote}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onWithdrawApplication(app.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-red-700 border border-slate-200 rounded-lg hover:border-red-200 self-start shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Cancelar envio</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Sub-tab 2: Saved Jobs */}
      {subTab === 'salvas' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Vagas Salvas para Candidatura
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Oportunidades marcadas no mural para envio rápido com seu currículo padrão.
              </p>
            </div>
          </div>

          {savedJobs.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <Bookmark className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-medium text-slate-800">Nenhuma vaga salva no momento.</p>
              <p className="text-xs text-slate-500">
                Clique em “Salvar vaga” ao visualizar qualquer oportunidade no mural público.
              </p>
              <button
                type="button"
                onClick={onExploreJobs}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Explorar vagas
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {savedJobs.map((job) => {
                const alreadyApplied = myApplications.some((a) => a.jobId === job.id);
                const statusMeta = getJobStatusMeta(job.status);
                return (
                  <div
                    key={job.id}
                    className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {job.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {job.company} · {job.city}, SP · {job.contractType} · {job.salaryDisplay} ·{' '}
                        <span className={statusMeta.textClass}>{statusMeta.label}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {job.status === 'Ativa' && (
                        <ShareJobButton job={job} variant="icon" align="right" />
                      )}
                      {alreadyApplied ? (
                        <span className="text-xs font-semibold text-emerald-700">
                          Candidatura enviada
                        </span>
                      ) : resumesCount === 0 ? (
                        <button
                          type="button"
                          onClick={onOpenResumeControl}
                          className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Cadastrar currículo
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleQuickApplySaved(job)}
                          className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Enviar currículo
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onToggleSaveJob(job.id)}
                        className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg text-slate-600 hover:text-red-700 cursor-pointer"
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Sub-tab 3: Real-time Notifications */}
      {subTab === 'notificacoes' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Notificações do Portal e WhatsApp
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Acompanhe atualizações das suas candidaturas, etapas no RH e novas vagas compatíveis.
              </p>
            </div>
            {notifications.some((n) => !n.read) && onMarkAllNotificationsRead && (
              <button
                type="button"
                onClick={() => void onMarkAllNotificationsRead()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Marcar todas como lidas</span>
              </button>
            )}
          </div>

          {!candidate ? (
            <div className="py-10 text-center space-y-3">
              <Bell className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-medium text-slate-800">
                Entre com sua conta Google para acompanhar alertas e atualizações em tempo real.
              </p>
              <button
                type="button"
                onClick={handleGoogleAuth}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg cursor-pointer"
              >
                Entrar com Google
              </button>
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <Bell className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-medium text-slate-800">
                Nenhuma notificação recebida ainda.
              </p>
              <p className="text-xs text-slate-500">
                Quando o RH atualizar sua candidatura ou surgir uma vaga compatível, avisaremos aqui no
                portal e as empresas poderão contatar você pelo WhatsApp.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {notifications.map((ntf) => {
                const waMeta = getChannelStatusMeta(ntf.whatsappStatus);
                return (
                  <div
                    key={ntf.id}
                    className={`py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                      ntf.read ? '' : 'bg-red-50/30 -mx-3 px-3 rounded-lg'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {ntf.eventType === 'admin_announcement' && (
                          <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200">
                            Mensagem do Administrador
                          </span>
                        )}
                        <h3 className="font-display text-sm font-bold text-slate-900">
                          {ntf.title}
                        </h3>
                        {!ntf.read && (
                          <span className="text-[11px] font-semibold text-red-700">Nova</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                        {ntf.message}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] pt-1">
                        <span className="text-slate-500 font-mono">
                          {formatDateTimePtBr(ntf.createdAt)}
                        </span>
                        <span className={`inline-flex items-center gap-1 ${waMeta.textClass}`}>
                          <MessageCircle className="w-3 h-3" aria-hidden="true" />
                          <span>WhatsApp: {waMeta.label}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {ntf.eventType === 'admin_announcement' && (
                        <button
                          type="button"
                          onClick={onOpenResumeControl}
                          className="px-3 py-1.5 text-xs font-semibold bg-red-600 hover:bg-red-700 text-white rounded-lg cursor-pointer"
                        >
                          Completar meu currículo →
                        </button>
                      )}
                      {!ntf.read && onMarkNotificationRead && (
                        <button
                          type="button"
                          onClick={() => void onMarkNotificationRead(ntf.id)}
                          className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          Marcar lida
                        </button>
                      )}
                      {onDeleteNotification && (
                        <button
                          type="button"
                          onClick={() => void onDeleteNotification(ntf.id)}
                          aria-label="Excluir notificação"
                          className="p-1.5 text-slate-400 hover:text-red-700 border border-slate-200 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Sub-tab 4: Account & Alerts */}
      {subTab === 'preferencias' &&
        (!candidate ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
            <p className="text-sm font-medium text-slate-800">
              Entre com sua conta Google para editar suas informações e alertas de vagas.
            </p>
            <button
              type="button"
              onClick={handleGoogleAuth}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Entrar com Google
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSavePreferences}
            className="bg-white border border-slate-200 rounded-xl p-6 max-w-3xl space-y-6"
          >
            <div className="pb-4 border-b border-slate-200">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Dados da Conta e Alertas de Vagas
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Controle suas informações de contato e os setores de seu interesse para vagas nas
                empresas da região.
              </p>
            </div>

            {prefsMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{prefsMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nome completo
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">E-mail</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">WhatsApp</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(17) 99999-0000"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Cidade</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                >
                  {CITY_OPTIONS.filter((c) => c !== 'Todas').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Cargo desejado
                </label>
                <input
                  type="text"
                  value={desiredRole}
                  onChange={(e) => setDesiredRole(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Disponibilidade
                </label>
                <input
                  type="text"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <p className="text-xs font-semibold text-slate-800">
                Contato por WhatsApp e alertas de vagas
              </p>
              <div className="grid grid-cols-1 gap-3">
                <label className="flex items-center gap-2.5 p-3 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyWhatsapp}
                    onChange={(e) => setNotifyWhatsapp(e.target.checked)}
                    className="w-4 h-4 accent-red-600"
                  />
                  <span>Autorizar contato das empresas pelo meu WhatsApp</span>
                </label>
              </div>

              <label className="flex items-center gap-2.5 text-sm font-medium text-slate-800 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={alertActive}
                  onChange={(e) => setAlertActive(e.target.checked)}
                  className="w-4 h-4 accent-red-600"
                />
                <span>Receber alertas de novas vagas compatíveis com meu perfil</span>
              </label>

              <div className="flex flex-wrap gap-2 pt-1">
                {CATEGORY_OPTIONS.filter((c): c is JobCategory => c !== 'Todas').map((cat) => {
                  const selected = alertCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleToggleAlertCategory(cat)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'border-red-600 bg-red-50 text-red-700 font-semibold'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={savingPrefs}
              className="px-5 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              {savingPrefs ? 'Salvando...' : 'Salvar preferências'}
            </button>
          </form>
        ))}

      {/* Recomendação para os usuários */}
      <div className="pt-2">
        <RecommendationsBanner compact />
      </div>
    </section>
  );
}
