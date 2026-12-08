import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  LayoutGrid,
  List,
  MapPin,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { PORTAL_BRAND, getCompanyLogo } from '../data/iquegamiStores';
import type { Application, CandidateProfile, Job, PublicCompany, ResumeRecord } from '../types';
import {
  CATEGORY_OPTIONS,
  CITY_OPTIONS,
  CONTRACT_OPTIONS,
  MODALITY_OPTIONS,
  formatRelativeDate,
  getJobStatusMeta,
} from '../utils/formatters';
import { syncUrlDeepLink } from '../utils/urlDeepLink';
import { findJobBySlugOrId } from '../utils/urlSlug';
import { RecommendationsBanner } from './RecommendationsBanner';
import { ShareJobButton } from './ShareJobButton';

interface JobsBoardProps {
  jobs: Job[];
  allActiveJobs?: Job[];
  availableCategories?: string[];
  publicCompanies?: PublicCompany[];
  totalPortalJobs: number;
  loading: boolean;
  searchQuery: string;
  selectedCity: string;
  selectedCategory: string;
  selectedContract: string;
  selectedModality: string;
  selectedCompanyFilter: string | null;
  deepLinkJobId?: string | null;
  onClearDeepLinkJob?: () => void;
  onActiveJobChange?: (jobId: string | null) => void;
  onQueryChange: (val: string) => void;
  onCityChange: (val: string) => void;
  onCategoryChange: (val: string) => void;
  onContractChange: (val: string) => void;
  onModalityChange: (val: string) => void;
  onClearCompanyFilter: () => void;
  onResetAllFilters: () => void;
  candidate: CandidateProfile | null;
  isCompanyOnly?: boolean;
  onGoToCompanyArea?: () => void;
  applications: Application[];
  onSubmitApplication: (payload: {
    jobId: string;
    candidateName: string;
    candidateEmail: string;
    candidatePhone: string;
    candidateCity: string;
    desiredRole: string;
    summary: string;
    skills: string[];
    coverNote: string;
    resumeId?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onGoToResume: () => void;
  onGoToResumes: (pendingJobId?: string) => void;
  onToggleSaveJob: (jobId: string) => Promise<void>;
  onSignInGoogle?: () => Promise<{ ok: boolean; error?: string }>;
  candidateResumes: ResumeRecord[];
}

type SortOrder = 'relevance' | 'newest' | 'az';

export function JobsBoard({
  jobs,
  allActiveJobs,
  availableCategories,
  publicCompanies = [],
  totalPortalJobs,
  loading,
  searchQuery,
  selectedCity,
  selectedCategory,
  selectedContract,
  selectedModality,
  selectedCompanyFilter,
  deepLinkJobId,
  onClearDeepLinkJob,
  onActiveJobChange,
  onQueryChange,
  onCityChange,
  onCategoryChange,
  onContractChange,
  onModalityChange,
  onClearCompanyFilter,
  onResetAllFilters,
  candidate,
  isCompanyOnly = false,
  onGoToCompanyArea,
  applications,
  onSubmitApplication,
  onGoToResume,
  onGoToResumes,
  onToggleSaveJob,
  onSignInGoogle,
  candidateResumes,
}: JobsBoardProps) {
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'split' | 'grid'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');

  const activeFilterCount =
    (selectedCity !== 'Todas' ? 1 : 0) +
    (selectedContract !== 'Todos' ? 1 : 0) +
    (selectedModality !== 'Todas' ? 1 : 0);

  // Application form state
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [coverNote, setCoverNote] = useState('');
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [customPhone, setCustomPhone] = useState('');
  const [customCity, setCustomCity] = useState('Olímpia');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const sortedJobs = useMemo(() => {
    const copy = [...jobs];
    if (sortOrder === 'newest' || sortOrder === 'relevance') {
      return copy.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    if (sortOrder === 'az') {
      return copy.sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
    }
    return copy;
  }, [jobs, sortOrder]);

  useEffect(() => {
    if (sortedJobs.length === 0) {
      setSelectedJobId(null);
      return;
    }
    if (!selectedJobId || !sortedJobs.some((j) => j.id === selectedJobId)) {
      setSelectedJobId(sortedJobs[0].id);
    }
  }, [sortedJobs, selectedJobId]);

  useEffect(() => {
    if (candidate) {
      setCustomName(candidate.fullName);
      setCustomEmail(candidate.email);
      setCustomPhone(candidate.phone);
      setCustomCity(candidate.city);
    }
  }, [candidate]);

  useEffect(() => {
    if (candidateResumes.length > 0 && !candidateResumes.some((r) => r.id === selectedResumeId)) {
      const def = candidateResumes.find((r) => r.isDefault) ?? candidateResumes[0];
      setSelectedResumeId(def.id);
    }
  }, [candidateResumes, selectedResumeId]);

  useEffect(() => {
    setFeedback(null);
    setCoverNote('');
    setShowCustomForm(false);
  }, [selectedJobId]);

  useEffect(() => {
    if (!deepLinkJobId) return;
    const targetPool = allActiveJobs && allActiveJobs.length > 0 ? allActiveJobs : sortedJobs;
    const found = findJobBySlugOrId(deepLinkJobId, targetPool);
    if (!found) return;
    if (!sortedJobs.some((j) => j.id === found.id)) {
      onResetAllFilters();
    }
    setSelectedJobId(found.id);
    setDetailModalOpen(true);
    syncUrlDeepLink({ jobId: found.id, jobTitle: found.title, jobCity: found.city });
    onActiveJobChange?.(found.id);
    onClearDeepLinkJob?.();
    window.setTimeout(() => {
      document.getElementById('mural-vagas')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }, [deepLinkJobId, allActiveJobs, sortedJobs, onResetAllFilters, onClearDeepLinkJob, onActiveJobChange]);

  const activeJob =
    (allActiveJobs ?? sortedJobs).find((j) => j.id === selectedJobId) ??
    sortedJobs.find((j) => j.id === selectedJobId) ??
    sortedJobs[0] ??
    null;

  const resolveJobBranding = (job: Job) => {
    const pc =
      publicCompanies.find((c) => c.id === job.employerId) ??
      publicCompanies.find(
        (c) => c.companyName.trim().toLowerCase() === job.company.trim().toLowerCase()
      );
    return {
      logoUrl: job.companyLogoUrl || pc?.logoUrl || getCompanyLogo(job.company),
      profilePhotoUrl: job.companyProfilePhotoUrl || pc?.profilePhotoUrl || null,
      verified: pc ? pc.verified : job.companyVerified,
    };
  };

  const isAlreadyApplied = (jobId: string): Application | undefined => {
    const emailToCheck = (candidate?.email || customEmail || '').trim().toLowerCase();
    if (!emailToCheck) return undefined;
    return applications.find(
      (a) => a.jobId === jobId && a.candidateEmail.trim().toLowerCase() === emailToCheck
    );
  };

  const handleSelectJob = (jobId: string) => {
    setSelectedJobId(jobId);
    const chosen = (allActiveJobs ?? sortedJobs).find((j) => j.id === jobId);
    syncUrlDeepLink({ jobId, jobTitle: chosen?.title, jobCity: chosen?.city });
    onActiveJobChange?.(jobId);
    if (viewMode === 'grid' || window.innerWidth < 1024) {
      setDetailModalOpen(true);
    }
  };

  const hasSavedResume = Boolean(candidate && candidateResumes.length > 0);
  const chosenResume =
    candidateResumes.find((r) => r.id === selectedResumeId) ??
    candidateResumes.find((r) => r.isDefault) ??
    candidateResumes[0];

  const handleApply = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeJob) return;

    if (!candidate || candidateResumes.length === 0) {
      setShowCustomForm(false);
      setFeedback({
        type: 'error',
        message: 'Para se candidatar a uma vaga, você deve preencher e salvar seu currículo primeiro.',
      });
      return;
    }

    const name = showCustomForm
      ? customName
      : chosenResume?.fullName || candidate.fullName || customName;
    const email = showCustomForm
      ? customEmail
      : chosenResume?.email || candidate.email || customEmail;
    const phone = showCustomForm
      ? customPhone
      : chosenResume?.phone || candidate.phone || customPhone;
    const city = showCustomForm
      ? customCity
      : chosenResume?.city || candidate.city || customCity;

    if (!name.trim() || !email.trim()) {
      setShowCustomForm(true);
      setFeedback({
        type: 'error',
        message: 'Confirme seu nome e e-mail do currículo para enviar a candidatura.',
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    const result = await onSubmitApplication({
      jobId: activeJob.id,
      candidateName: name,
      candidateEmail: email,
      candidatePhone: phone,
      candidateCity: city,
      desiredRole: chosenResume?.desiredRole || candidate.desiredRole || activeJob.title,
      summary: chosenResume?.summary || candidate.summary || '',
      skills: chosenResume?.skills || candidate.skills || [],
      coverNote,
      resumeId: chosenResume?.id,
    });
    setSubmitting(false);

    if (result.ok) {
      setFeedback({
        type: 'success',
        message: `Currículo enviado com sucesso para o RH de ${activeJob.company}.`,
      });
      setShowCustomForm(false);
      setCoverNote('');
    } else {
      setFeedback({
        type: 'error',
        message: result.error || 'Não foi possível concluir sua candidatura.',
      });
    }
  };

  const renderJobDetailContent = (job: Job) => {
    const existingApp = isAlreadyApplied(job.id);
    const isSaved = Boolean(candidate?.savedJobIds?.includes(job.id));
    const statusMeta = getJobStatusMeta(job.status);

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="pb-6 border-b border-slate-200">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs mb-1.5">
                <span className={`inline-flex items-center gap-1 ${statusMeta.textClass}`}>
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{statusMeta.label}</span>
                </span>
                {job.featured && (
                  <>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="font-semibold text-red-700">Vaga em destaque</span>
                  </>
                )}
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
                {job.title}
              </h3>
              <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-700">
                {(() => {
                  const brand = resolveJobBranding(job);
                  return (
                    <>
                      {brand.profilePhotoUrl && (
                        <img
                          src={brand.profilePhotoUrl}
                          alt={`Perfil de ${job.company}`}
                          className="w-6 h-6 rounded-full object-cover border border-slate-200 shrink-0"
                        />
                      )}
                      {brand.logoUrl && (
                        <img
                          src={brand.logoUrl}
                          alt={job.company}
                          className="h-5 w-auto object-contain shrink-0"
                        />
                      )}
                      <span className="font-semibold text-slate-900">{job.company}</span>
                      {brand.verified && (
                        <>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
                            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            Empresa verificada
                          </span>
                        </>
                      )}
                    </>
                  );
                })()}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <ShareJobButton job={job} variant="button" align="right" />

              {candidate && !isCompanyOnly && (
                <button
                  type="button"
                  onClick={() => onToggleSaveJob(job.id)}
                  aria-pressed={isSaved}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSaved
                      ? 'border-red-600 bg-red-50 text-red-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${isSaved ? 'fill-red-600 text-red-600' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{isSaved ? 'Salva' : 'Salvar vaga'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Unboxed metadata line */}
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-600">
            <span>
              {job.city}, SP ({job.neighborhood})
            </span>
            <span aria-hidden="true">·</span>
            <span>{job.contractType}</span>
            <span aria-hidden="true">·</span>
            <span>{job.modality}</span>
            <span aria-hidden="true">·</span>
            <span>{formatRelativeDate(job.createdAt)}</span>
            {job.sourceUrl && (
              <>
                <span aria-hidden="true">·</span>
                <a
                  href={job.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-800 hover:text-blue-900 font-medium underline underline-offset-2"
                >
                  <span>Anúncio original</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </>
            )}
          </div>

          {/* Salary & Schedule */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
            <div>
              <p className="text-xs text-slate-500">Remuneração</p>
              <p className="font-mono text-base font-semibold text-slate-900 tabular-nums mt-0.5">
                {job.salaryDisplay}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Jornada / Escala</p>
              <p className="text-sm font-medium text-slate-800 mt-0.5">{job.schedule}</p>
            </div>
          </div>
        </div>

        {/* 1-Click Application Box */}
        <div className="pb-6 border-b border-slate-200">
          {isCompanyOnly ? (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <Building2 className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Conta empresarial conectada
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    Contas de empresas não criam currículo nem enviam candidaturas. Utilize a Área
                    da Empresa para cadastrar e gerenciar suas vagas.
                  </p>
                </div>
              </div>
              {onGoToCompanyArea && (
                <button
                  type="button"
                  onClick={() => {
                    setDetailModalOpen(false);
                    onGoToCompanyArea();
                  }}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Ir para Área da Empresa
                </button>
              )}
            </div>
          ) : existingApp ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-emerald-900">
                    Candidatura enviada · Status: {existingApp.status}
                  </p>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    Seu currículo foi recebido pelo RH de {job.company}. Acompanhe na Área do
                    Candidato.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onGoToResume}
                className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ver candidaturas
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {!hasSavedResume ? (
                <div className="bg-amber-50/80 border border-amber-200 rounded-lg p-4 space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {candidate
                        ? 'Complete seu currículo antes de se candidatar'
                        : 'Cadastre seu currículo para se candidatar'}
                    </p>
                    <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                      {candidate
                        ? `Olá, ${candidate.fullName}! Para enviar sua candidatura para ${job.company}, primeiro preencha e salve seu currículo no Controle de Currículo. Depois disso, a candidatura em 1 clique será liberada.`
                        : `Para enviar seu currículo para ${job.company}, você precisa preencher e salvar seu currículo no portal primeiro. Se já tiver currículo salvo, entre com sua conta Google.`}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setDetailModalOpen(false);
                        onGoToResumes(job.id);
                      }}
                      className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {candidate ? 'Preencher currículo agora' : 'Cadastrar currículo agora'}
                    </button>

                    {!candidate && onSignInGoogle && (
                      <button
                        type="button"
                        onClick={async () => {
                          await onSignInGoogle();
                        }}
                        className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Já tenho currículo · Entrar com Google
                      </button>
                    )}
                  </div>
                </div>
              ) : !showCustomForm ? (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Currículo pronto para envio rápido
                      </p>
                      <p className="text-sm font-semibold text-slate-900">
                        {chosenResume?.fullName || candidate?.fullName} ·{' '}
                        {chosenResume?.email || candidate?.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCustomForm(true)}
                      className="text-xs font-medium text-red-700 hover:text-red-800 underline underline-offset-2 self-start sm:self-auto cursor-pointer"
                    >
                      Alterar dados ou adicionar recado
                    </button>
                  </div>

                  {candidateResumes.length > 1 && (
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Currículo selecionado para envio
                      </label>
                      <select
                        value={chosenResume?.id || selectedResumeId}
                        onChange={(e) => setSelectedResumeId(e.target.value)}
                        className="w-full sm:w-80 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                      >
                        {candidateResumes.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.label}
                            {r.isDefault ? ' (Padrão)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleApply()}
                      className="px-5 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                    >
                      {submitting ? 'Enviando currículo...' : 'Candidatar-se com 1 clique'}
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleApply}
                  className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">
                      Enviar currículo para esta vaga
                    </p>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setShowCustomForm(false)}
                        className="text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        Usar envio em 1 clique
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Nome completo *
                      </label>
                      <input
                        type="text"
                        required
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        E-mail *
                      </label>
                      <input
                        type="email"
                        required
                        value={customEmail}
                        onChange={(e) => setCustomEmail(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        WhatsApp / Telefone *
                      </label>
                      <input
                        type="tel"
                        required
                        value={customPhone}
                        onChange={(e) => setCustomPhone(e.target.value)}
                        placeholder="(17) 99999-0000"
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Cidade atual
                      </label>
                      <input
                        type="text"
                        value={customCity}
                        onChange={(e) => setCustomCity(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Mensagem breve ao recrutador (opcional)
                    </label>
                    <textarea
                      rows={2}
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                      placeholder="Ex.: Tenho disponibilidade de horário e experiência em supermercado."
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-5 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      {submitting ? 'Enviando...' : 'Confirmar candidatura'}
                    </button>
                  </div>
                </form>
              )}

              {feedback && (
                <p
                  role="status"
                  className={`text-sm ${
                    feedback.type === 'success' ? 'text-emerald-700 font-medium' : 'text-red-700'
                  }`}
                >
                  {feedback.message}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Description */}
        <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
          <div>
            <h4 className="font-display text-base font-semibold text-slate-900 mb-2">
              Sobre a oportunidade
            </h4>
            <p>{job.description}</p>
          </div>

          {job.responsibilities.length > 0 && (
            <div className="pt-5 border-t border-slate-100">
              <h4 className="font-display text-base font-semibold text-slate-900 mb-2.5">
                Principais atividades
              </h4>
              <ul className="space-y-1.5 list-disc pl-5">
                {job.responsibilities.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {job.requirements.length > 0 && (
            <div className="pt-5 border-t border-slate-100">
              <h4 className="font-display text-base font-semibold text-slate-900 mb-2.5">
                Requisitos esperados
              </h4>
              <ul className="space-y-1.5 list-disc pl-5">
                {job.requirements.map((req, idx) => (
                  <li key={idx}>{req}</li>
                ))}
              </ul>
            </div>
          )}

          {job.benefits.length > 0 && (
            <div className="pt-5 border-t border-slate-100">
              <h4 className="font-display text-base font-semibold text-slate-900 mb-2.5">
                Benefícios oferecidos
              </h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {job.benefits.map((benefit, idx) => (
                  <li key={idx} className="text-slate-700 flex items-start gap-2">
                    <span className="text-red-600 font-semibold" aria-hidden="true">
                      —
                    </span>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <section id="mural-vagas" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Mural de Vagas · {PORTAL_BRAND.name}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Filtre por departamento, cidade ou regime de contratação e envie seu currículo
            diretamente para o RH das empresas participantes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Modo de exibição das vagas"
            className="inline-flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-lg"
          >
            <button
              type="button"
              onClick={() => {
                setViewMode('split');
                setDetailModalOpen(false);
              }}
              aria-pressed={viewMode === 'split'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                viewMode === 'split'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Lista</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Grade</span>
            </button>
          </div>

          <select
            aria-label="Ordenar vagas"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as SortOrder)}
            className="px-3 py-1.5 text-xs font-medium border border-slate-200 bg-white rounded-lg text-slate-700 focus:outline-none focus:border-red-600 cursor-pointer"
          >
            <option value="relevance">Ordenar: Destaques</option>
            <option value="newest">Mais recentes</option>
            <option value="az">Ordem alfabética (A–Z)</option>
          </select>

          <p className="text-sm font-medium text-slate-700 tabular-nums shrink-0">
            {sortedJobs.length} {sortedJobs.length === 1 ? 'vaga encontrada' : 'vagas encontradas'}
          </p>
        </div>
      </div>

      {/* Category Segmented Controls (Interactive Filter Buttons) */}
      <div
        role="tablist"
        aria-label="Filtrar por departamento"
        className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-4 snap-x no-scrollbar"
      >
        {(availableCategories && availableCategories.length > 0
          ? availableCategories
          : [...CATEGORY_OPTIONS]
        ).map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onCategoryChange(category)}
              className={`px-3.5 min-h-[40px] text-xs sm:text-sm font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 snap-start cursor-pointer ${
                active
                  ? 'bg-red-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {category === 'Todas' ? 'Todos os departamentos' : category}
            </button>
          );
        })}
      </div>

      {/* Secondary Filter Toolbar (Search + Mobile Collapsible Filters) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 mb-6 space-y-2.5">
        <div className="flex items-center gap-2 sm:hidden">
          <label className="flex-1 flex items-center gap-2 border border-slate-200 rounded-xl px-3 min-h-[44px] bg-slate-50 focus-within:bg-white focus-within:border-red-600">
            <Search className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Cargo ou empresa..."
              className="w-full text-sm text-slate-900 bg-transparent focus:outline-none"
            />
          </label>
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            aria-expanded={mobileFiltersOpen}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[44px] text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mobileFiltersOpen || activeFilterCount > 0
                ? 'border-red-600 bg-red-50 text-red-700'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            <span>Filtros{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
          </button>
        </div>

        <div
          className={`${
            mobileFiltersOpen ? 'grid' : 'hidden sm:grid'
          } grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3`}
        >
          <label className="hidden sm:flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 focus-within:bg-white focus-within:border-red-600">
            <Search className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Filtrar por cargo ou loja..."
              className="w-full text-sm text-slate-900 bg-transparent focus:outline-none"
            />
          </label>

          <label className="flex items-center gap-2 border border-slate-200 rounded-xl sm:rounded-lg px-3 min-h-[44px] sm:min-h-0 sm:py-2 bg-slate-50">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            <select
              aria-label="Cidade"
              value={selectedCity}
              onChange={(e) => onCityChange(e.target.value)}
              className="w-full text-sm text-slate-800 bg-transparent focus:outline-none cursor-pointer"
            >
              {CITY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c === 'Todas' ? 'Cidade: Todas' : c}
                </option>
              ))}
            </select>
          </label>

          <select
            aria-label="Regime de contratação"
            value={selectedContract}
            onChange={(e) => onContractChange(e.target.value)}
            className="border border-slate-200 rounded-xl sm:rounded-lg px-3 min-h-[44px] sm:min-h-0 sm:py-2 text-sm text-slate-800 bg-slate-50 focus:outline-none focus:border-red-600 cursor-pointer"
          >
            {CONTRACT_OPTIONS.map((ct) => (
              <option key={ct} value={ct}>
                {ct === 'Todos' ? 'Contrato: Todos' : `Contrato: ${ct}`}
              </option>
            ))}
          </select>

          <select
            aria-label="Modalidade de trabalho"
            value={selectedModality}
            onChange={(e) => onModalityChange(e.target.value)}
            className="border border-slate-200 rounded-xl sm:rounded-lg px-3 min-h-[44px] sm:min-h-0 sm:py-2 text-sm text-slate-800 bg-slate-50 focus:outline-none focus:border-red-600 cursor-pointer"
          >
            {MODALITY_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {m === 'Todas' ? 'Modalidade: Todas' : `Modalidade: ${m}`}
              </option>
            ))}
          </select>
        </div>

        {(searchQuery.trim() ||
          selectedCity !== 'Todas' ||
          selectedCategory !== 'Todas' ||
          selectedContract !== 'Todos' ||
          selectedModality !== 'Todas' ||
          selectedCompanyFilter) && (
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={onResetAllFilters}
              className="text-xs font-semibold text-red-700 hover:text-red-800 underline underline-offset-2 cursor-pointer"
            >
              Limpar todos os filtros
            </button>
          </div>
        )}
      </div>

      {/* Active Company Filter Notice */}
      {selectedCompanyFilter && (
        <div className="mb-5 flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg px-4 py-2.5 text-sm text-blue-900">
          <span>
            Exibindo vagas da unidade: <strong>{selectedCompanyFilter}</strong>
          </span>
          <button
            type="button"
            onClick={onClearCompanyFilter}
            className="text-xs font-semibold text-blue-800 hover:text-blue-950 underline underline-offset-2 cursor-pointer"
          >
            Limpar filtro
          </button>
        </div>
      )}

      {/* Loading / Empty / Populated Master-Detail Board */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-32 bg-white border border-slate-200 rounded-xl animate-pulse"
              />
            ))}
          </div>
          <div className="hidden lg:block lg:col-span-7 h-[460px] bg-white border border-slate-200 rounded-xl animate-pulse" />
        </div>
      ) : sortedJobs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
          <Briefcase className="w-9 h-9 text-red-600 mx-auto" />
          <div className="space-y-1">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              {totalPortalJobs === 0
                ? 'Nenhuma vaga publicada no momento'
                : 'Nenhuma vaga corresponde aos filtros selecionados'}
            </h3>
            <p className="text-sm text-slate-600 max-w-lg mx-auto">
              {totalPortalJobs === 0
                ? isCompanyOnly
                  ? 'Nenhuma vaga publicada no momento. Acesse a Área da Empresa para cadastrar uma nova oportunidade.'
                  : 'Nenhuma vaga publicada no momento. Cadastre seu currículo agora para ficar disponível para as empresas parceiras do portal.'
                : 'Tente ampliar a busca para todas as cidades ou limpar os filtros ativos.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {totalPortalJobs === 0 ? (
              isCompanyOnly ? (
                onGoToCompanyArea && (
                  <button
                    type="button"
                    onClick={onGoToCompanyArea}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Cadastrar vaga na Área da Empresa
                  </button>
                )
              ) : (
                <button
                  type="button"
                  onClick={() => onGoToResumes()}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Cadastrar meu currículo
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={onResetAllFilters}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Mostrar todas as vagas
              </button>
            )}
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {sortedJobs.map((job) => {
            const applied = Boolean(isAlreadyApplied(job.id));
            const isSaved = Boolean(candidate?.savedJobIds?.includes(job.id));
            const statusMeta = getJobStatusMeta(job.status);

            return (
              <article
                key={job.id}
                className={`border rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors ${statusMeta.cardClass}`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold">
                        <span className="text-blue-800">{job.category}</span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className={statusMeta.textClass}>{statusMeta.label}</span>
                        {job.featured && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span className="text-red-700">Destaque</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-display text-base font-bold text-slate-900 leading-snug mt-1">
                        {job.title}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        {(() => {
                          const brand = resolveJobBranding(job);
                          return (
                            <>
                              {brand.profilePhotoUrl && (
                                <img
                                  src={brand.profilePhotoUrl}
                                  alt={`Perfil de ${job.company}`}
                                  className="w-5 h-5 rounded-full object-cover border border-slate-200 shrink-0"
                                />
                              )}
                              {brand.logoUrl && (
                                <img
                                  src={brand.logoUrl}
                                  alt={job.company}
                                  className="h-4 w-auto object-contain shrink-0"
                                />
                              )}
                            </>
                          );
                        })()}
                        <p className="text-xs sm:text-sm font-medium text-slate-700 truncate">
                          {job.company} · {job.neighborhood}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <ShareJobButton job={job} variant="icon" align="right" />
                      {!isCompanyOnly && (
                        <button
                          type="button"
                          onClick={() => onToggleSaveJob(job.id)}
                          aria-label={isSaved ? 'Remover vaga salva' : 'Salvar vaga'}
                          className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-700 hover:bg-slate-100 cursor-pointer shrink-0"
                        >
                          <Bookmark
                            className={`w-4 h-4 ${isSaved ? 'fill-red-600 text-red-600' : ''}`}
                          />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {job.salaryDisplay}
                  </p>

                  {job.description && (
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {job.description}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <span>{job.city}, SP</span>
                    <span aria-hidden="true">·</span>
                    <span>{job.contractType}</span>
                    <span aria-hidden="true">·</span>
                    <span>{job.modality}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatRelativeDate(job.createdAt)}</span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    {applied ? (
                      <span className="text-xs font-semibold text-emerald-700">
                        Candidatura enviada
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">Clique para detalhes</span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleSelectJob(job.id)}
                      className="inline-flex items-center justify-center gap-1 px-4 min-h-[40px] bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl sm:rounded-lg transition-colors cursor-pointer"
                    >
                      <span>Ver vaga</span>
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Job List (Left Column) */}
          <div className="lg:col-span-5 space-y-3 lg:max-h-[calc(100vh-7.5rem)] lg:overflow-y-auto lg:pr-1">
            {sortedJobs.map((job) => {
              const isSelected = activeJob?.id === job.id;
              const applied = Boolean(isAlreadyApplied(job.id));
              const statusMeta = getJobStatusMeta(job.status);

              return (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => handleSelectJob(job.id)}
                  className={`w-full text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                    statusMeta.cardClass
                  } ${isSelected ? 'ring-2 ring-red-600' : ''}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold mb-1">
                        <span className="text-blue-800">{job.category}</span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className={statusMeta.textClass}>{statusMeta.label}</span>
                        {job.featured && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span className="text-red-700">Destaque</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-display text-base font-bold text-slate-900 leading-snug">
                        {job.title}
                      </h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        {(() => {
                          const brand = resolveJobBranding(job);
                          return (
                            <>
                              {brand.profilePhotoUrl && (
                                <img
                                  src={brand.profilePhotoUrl}
                                  alt={`Perfil de ${job.company}`}
                                  className="w-5 h-5 rounded-full object-cover border border-slate-200 shrink-0"
                                />
                              )}
                              {brand.logoUrl && (
                                <img
                                  src={brand.logoUrl}
                                  alt={job.company}
                                  className="h-4 w-auto object-contain shrink-0"
                                />
                              )}
                            </>
                          );
                        })()}
                        <p className="text-sm font-medium text-slate-700 truncate">
                          {job.company} · {job.neighborhood}
                        </p>
                      </div>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 mt-1 ${
                        isSelected ? 'text-red-600' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                  </div>

                  <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums mt-3">
                    {job.salaryDisplay}
                  </p>

                  {/* Zero-Pill Unboxed Metadata */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <span>{job.city}, SP</span>
                    <span aria-hidden="true">·</span>
                    <span>{job.contractType}</span>
                    <span aria-hidden="true">·</span>
                    <span>{job.modality}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatRelativeDate(job.createdAt)}</span>
                  </div>

                  {applied && (
                    <p className="mt-2.5 text-xs font-semibold text-emerald-700">
                      Candidatura enviada
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          {/* Sticky Detail Panel (Desktop Right Column) */}
          {activeJob && (
            <div className="hidden lg:block lg:col-span-7 bg-white border border-slate-200 rounded-xl p-7 sticky top-20 max-h-[calc(100vh-6.5rem)] overflow-y-auto">
              {renderJobDetailContent(activeJob)}
            </div>
          )}
        </div>
      )}

      {/* Responsive Detail Modal / Bottom Sheet */}
      {detailModalOpen && activeJob && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeJob.title}
          className={`fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-end sm:items-center justify-center ${
            viewMode === 'split' ? 'lg:hidden' : ''
          }`}
        >
          <div className="bg-white w-full max-h-[92dvh] rounded-t-3xl sm:rounded-2xl sm:max-w-2xl flex flex-col overflow-hidden">
            <div className="sm:hidden pt-3 pb-1 flex justify-center shrink-0">
              <span className="w-10 h-1.5 bg-slate-300 rounded-full" aria-hidden="true" />
            </div>
            <div className="flex items-center justify-between px-5 sm:px-6 py-3 border-b border-slate-200 shrink-0">
              <span className="text-xs font-semibold text-slate-500">Detalhes da vaga</span>
              <button
                type="button"
                onClick={() => {
                  setDetailModalOpen(false);
                  syncUrlDeepLink({});
                  onActiveJobChange?.(null);
                }}
                aria-label="Fechar detalhes da vaga"
                className="w-11 h-11 inline-flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-5 sm:p-6 pb-8">
              {renderJobDetailContent(activeJob)}
            </div>
          </div>
        </div>
      )}

      {/* Recomendação para os usuários */}
      <div className="mt-10">
        <RecommendationsBanner compact />
      </div>
    </section>
  );
}
