import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Briefcase,
  Building2,
  CheckCircle2,
  ExternalLink,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { getCompanyLogo, resolveCompanyDescription } from '../data/iquegamiStores';
import type { Application, CandidateProfile, Job, PublicCompany, ResumeRecord } from '../types';
import { formatRelativeDate, formatShortDate, getJobStatusMeta } from '../utils/formatters';
import { buildJobWhatsAppShareUrl } from '../utils/urlDeepLink';
import { buildCompanyPath, buildJobPath } from '../utils/urlSlug';
import { ShareJobButton } from './ShareJobButton';

interface JobDetailPageViewProps {
  job: Job | null;
  allActiveJobs?: Job[];
  publicCompanies?: PublicCompany[];
  loading?: boolean;
  backLabel?: string;
  candidate: CandidateProfile | null;
  isCompanyOnly?: boolean;
  applications: Application[];
  candidateResumes: ResumeRecord[];
  onBack: () => void;
  onExploreAllJobs: () => void;
  onSelectJob: (job: Job) => void;
  onSelectCompany: (companyName: string) => void;
  onGoToCompanyArea?: () => void;
  onGoToResume: () => void;
  onGoToResumes: (pendingJobId?: string) => void;
  onToggleSaveJob: (jobId: string) => Promise<void>;
  onSignInGoogle?: () => Promise<{ ok: boolean; error?: string }>;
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
}

export function JobDetailPageView({
  job,
  allActiveJobs = [],
  publicCompanies = [],
  loading = false,
  backLabel = 'Voltar ao Mural de Vagas',
  candidate,
  isCompanyOnly = false,
  applications,
  candidateResumes,
  onBack,
  onExploreAllJobs,
  onSelectJob,
  onSelectCompany,
  onGoToCompanyArea,
  onGoToResume,
  onGoToResumes,
  onToggleSaveJob,
  onSignInGoogle,
  onSubmitApplication,
}: JobDetailPageViewProps) {
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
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
  }, [job?.id]);

  const companyProfile = useMemo(() => {
    if (!job) return null;
    return (
      publicCompanies.find((c) => c.id === job.employerId) ??
      publicCompanies.find(
        (c) => c.companyName.trim().toLowerCase() === job.company.trim().toLowerCase()
      ) ??
      null
    );
  }, [job, publicCompanies]);

  const companyLogoUrl = job
    ? job.companyLogoUrl || companyProfile?.logoUrl || getCompanyLogo(job.company)
    : null;
  const companyVerified = job ? Boolean(companyProfile?.verified ?? job.companyVerified) : false;

  const companyOpenJobsCount = useMemo(() => {
    if (!job) return 0;
    return allActiveJobs.filter(
      (j) => j.company.trim().toLowerCase() === job.company.trim().toLowerCase()
    ).length;
  }, [allActiveJobs, job]);

  const relatedJobs = useMemo(() => {
    if (!job) return [];
    const others = allActiveJobs.filter((j) => j.id !== job.id);
    const sameCategoryOrCity = others.filter(
      (j) => j.category === job.category || j.city === job.city
    );
    const pool = sameCategoryOrCity.length >= 3 ? sameCategoryOrCity : others;
    return pool.slice(0, 3);
  }, [allActiveJobs, job]);

  if (loading && !job) {
    return (
      <div className="min-h-screen bg-slate-50 pb-20">
        <div className="bg-white border-b border-slate-200 h-12" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <div className="h-56 bg-white border border-slate-200 rounded-2xl animate-pulse" />
            <div className="h-72 bg-white border border-slate-200 rounded-2xl animate-pulse" />
          </div>
          <div className="lg:col-span-4 h-72 bg-white border border-slate-200 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-slate-50 pb-20">
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center">
            <button
              type="button"
              onClick={onExploreAllJobs}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 hover:text-slate-950 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Voltar ao Mural de Vagas</span>
            </button>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
          <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
              <Briefcase className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Vaga encerrada ou não encontrada
            </h1>
            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              Esta oportunidade pode ter sido preenchida ou removida pelo recrutador. Veja outras
              vagas abertas em Olímpia e região no mural completo.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onExploreAllJobs}
                className="inline-flex items-center gap-2 px-5 min-h-[44px] bg-slate-900 hover:bg-teal-800 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                <span>Ver vagas abertas</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const statusMeta = getJobStatusMeta(job.status);
  const isSaved = Boolean(candidate?.savedJobIds?.includes(job.id));
  const emailToCheck = (candidate?.email || customEmail || '').trim().toLowerCase();
  const existingApp = emailToCheck
    ? applications.find(
        (a) => a.jobId === job.id && a.candidateEmail.trim().toLowerCase() === emailToCheck
      )
    : undefined;

  const hasSavedResume = Boolean(candidate && candidateResumes.length > 0);
  const chosenResume =
    candidateResumes.find((r) => r.id === selectedResumeId) ??
    candidateResumes.find((r) => r.isDefault) ??
    candidateResumes[0];

  const handleApply = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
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
      jobId: job.id,
      candidateName: name,
      candidateEmail: email,
      candidatePhone: phone,
      candidateCity: city,
      desiredRole: chosenResume?.desiredRole || candidate.desiredRole || job.title,
      summary: chosenResume?.summary || candidate.summary || '',
      skills: chosenResume?.skills || candidate.skills || [],
      coverNote,
      resumeId: chosenResume?.id,
    });
    setSubmitting(false);

    if (result.ok) {
      setFeedback({
        type: 'success',
        message: `Currículo enviado com sucesso para o RH de ${job.company}.`,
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

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Clean Non-Sticky Breadcrumb Navigation */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 min-h-[40px] text-xs sm:text-sm font-semibold text-slate-700 hover:text-slate-950 transition-colors cursor-pointer whitespace-nowrap shrink-0 rounded-lg px-2 py-1 -ml-2"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>

          <nav
            aria-label="Localização da vaga"
            className="hidden sm:flex items-center gap-2 text-xs text-slate-500 min-w-0"
          >
            <a
              href="/vagas"
              onClick={(e) => {
                e.preventDefault();
                onExploreAllJobs();
              }}
              className="hover:text-slate-900 transition-colors shrink-0"
            >
              Mural de Vagas
            </a>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <span className="shrink-0">{job.city}, SP</span>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <span className="truncate font-medium text-slate-700 max-w-[260px]">{job.title}</span>
          </nav>
        </div>
      </div>

      {/* Main Dedicated Job Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Primary Left Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* Job Identity Header Card */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500">
                  <span className="font-semibold text-teal-800">{job.category}</span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className={`inline-flex items-center gap-1 ${statusMeta.textClass}`}>
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{statusMeta.label}</span>
                  </span>
                  {job.featured && (
                    <>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-semibold text-red-700">Vaga em destaque</span>
                    </>
                  )}
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span>{formatRelativeDate(job.createdAt)}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {!isCompanyOnly && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!hasSavedResume) {
                          onGoToResumes(job.id);
                          return;
                        }
                        document.getElementById('candidatura-vaga')?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'start',
                        });
                      }}
                      className="inline-flex items-center gap-1.5 px-4 min-h-[38px] bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{existingApp ? 'Ver minha candidatura' : 'Candidatar-se'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                  <ShareJobButton job={job} variant="button" align="right" />
                  {candidate && !isCompanyOnly && (
                    <button
                      type="button"
                      onClick={() => onToggleSaveJob(job.id)}
                      aria-pressed={isSaved}
                      className={`inline-flex items-center gap-1.5 px-3 min-h-[38px] text-xs font-semibold border rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isSaved
                          ? 'border-red-600 bg-red-50 text-red-700'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${isSaved ? 'fill-red-600 text-red-600' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{isSaved ? 'Salva' : 'Salvar'}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight text-balance">
                  {job.title}
                </h1>

                {/* Company Lockup Row */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={buildCompanyPath(job.company)}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectCompany(job.company);
                    }}
                    className="inline-flex items-center gap-2.5 group"
                  >
                    <span className="w-10 h-10 rounded-xl bg-white border border-slate-200 p-1.5 flex items-center justify-center overflow-hidden shrink-0">
                      {companyLogoUrl ? (
                        <img
                          src={companyLogoUrl}
                          alt={`Logo de ${job.company}`}
                          referrerPolicy="no-referrer"
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <Building2 className="w-4 h-4 text-slate-500" aria-hidden="true" />
                      )}
                    </span>
                    <span className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-teal-700 transition-colors break-words">
                      {job.hiringCompany && job.hiringCompany.trim().toLowerCase() !== job.company.trim().toLowerCase()
                        ? job.hiringCompany
                        : job.company}
                    </span>
                  </a>

                  {companyVerified && (
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Empresa verificada</span>
                    </span>
                  )}

                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>

                  <span className="inline-flex items-center gap-1 text-xs sm:text-sm text-slate-600">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span>
                      {job.city}, SP{job.neighborhood ? ` (${job.neighborhood})` : ''}
                    </span>
                  </span>

                  {job.sourceUrl && (
                    <>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <a
                        href={job.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 underline underline-offset-2"
                      >
                        <span>Anúncio original</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </>
                  )}
                </div>

                {(job.company.trim().toLowerCase() === 'rh olímpia' ||
                  (job.hiringCompany &&
                    job.hiringCompany.trim().toLowerCase() !== job.company.trim().toLowerCase())) && (
                  <p className="text-xs text-teal-900 bg-teal-50/80 border border-teal-200 rounded-lg px-3 py-2">
                    {job.hiringCompany &&
                    job.hiringCompany.trim().toLowerCase() !== job.company.trim().toLowerCase() ? (
                      <>
                        Empresa contratante: <strong>{job.hiringCompany}</strong> · Vaga anunciada e
                        gerenciada por intermédio de <strong>{job.company}</strong>.
                      </>
                    ) : (
                      <>
                        Recrutamento conduzido pelo <strong>RH Olímpia</strong> para empresa
                        parceira contratante na região.
                      </>
                    )}
                  </p>
                )}
              </div>

              {/* Structured Compensation & Schedule Strip */}
              <div className="pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Remuneração
                  </p>
                  <p
                    className={`${
                      /\d/.test(job.salaryDisplay || '') ? 'font-mono tabular-nums' : 'font-sans'
                    } text-base font-bold text-slate-900 mt-1`}
                  >
                    {job.salaryDisplay || 'A combinar'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Jornada / Escala
                  </p>
                  <p className="text-sm font-semibold text-slate-800 mt-1">
                    {job.schedule || 'Horário comercial'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Regime &amp; Modalidade
                  </p>
                  <p className="text-sm font-semibold text-slate-800 mt-1">
                    {job.contractType} · {job.modality}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Vagas &amp; Encerramento
                  </p>
                  <p className="text-sm font-semibold text-slate-800 mt-1 tabular-nums">
                    {(job.vacanciesCount ?? 1)}{' '}
                    {(job.vacanciesCount ?? 1) === 1 ? 'vaga' : 'vagas'}
                    {job.expiresAt ? ` · Até ${formatShortDate(job.expiresAt)}` : ''}
                  </p>
                </div>
              </div>

              {!isCompanyOnly && (
                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 lg:hidden">
                  <span className="text-xs text-slate-600">
                    Interessado nesta oportunidade? Envie seu currículo gratuitamente.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (!hasSavedResume) {
                        onGoToResumes(job.id);
                        return;
                      }
                      document.getElementById('candidatura-vaga')?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      });
                    }}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 min-h-[44px] bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-xl transition-colors cursor-pointer"
                  >
                    <span>{existingApp ? 'Ver minha candidatura' : 'Candidatar-se agora'}</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </section>

            {/* Full Job Specification Card */}
            <article className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-7 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
              <section className="space-y-2.5">
                <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                  Sobre a oportunidade
                </h2>
                <p className="whitespace-pre-line">{job.description}</p>
              </section>

              {job.responsibilities.length > 0 && (
                <section className="pt-6 border-t border-slate-100 space-y-3">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Principais atividades
                  </h2>
                  <ul className="space-y-2 list-disc pl-5">
                    {job.responsibilities.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </section>
              )}

              {job.requirements.length > 0 && (
                <section className="pt-6 border-t border-slate-100 space-y-3">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Requisitos esperados
                  </h2>
                  <ul className="space-y-2 list-disc pl-5">
                    {job.requirements.map((req, idx) => (
                      <li key={idx}>{req}</li>
                    ))}
                  </ul>
                </section>
              )}

              {job.benefits.length > 0 && (
                <section className="pt-6 border-t border-slate-100 space-y-3">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Benefícios oferecidos
                  </h2>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {job.benefits.map((benefit, idx) => (
                      <li key={idx} className="text-slate-700 flex items-start gap-2">
                        <span className="text-teal-700 font-bold" aria-hidden="true">
                          —
                        </span>
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </article>
          </div>

          {/* Sticky Right Application & Employer Sidebar */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
            {/* Application Card */}
            <div id="candidatura-vaga" className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 scroll-mt-24">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                  Candidatura online
                </p>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Enviar currículo para esta vaga
                </h2>
              </div>

              {isCompanyOnly ? (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <Building2 className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Contas de empresas não criam currículo nem enviam candidaturas. Utilize a Área
                      da Empresa para publicar e gerenciar suas vagas.
                    </p>
                  </div>
                  {onGoToCompanyArea && (
                    <button
                      type="button"
                      onClick={onGoToCompanyArea}
                      className="w-full min-h-[42px] px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                    >
                      Ir para Área da Empresa
                    </button>
                  )}
                </div>
              ) : existingApp ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-sm font-semibold text-emerald-900">
                        Candidatura enviada · {existingApp.status}
                      </p>
                      <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                        Seu currículo foi recebido pelo RH de {job.company}. Acompanhe o andamento
                        na Área do Candidato.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onGoToResume}
                    className="w-full min-h-[40px] px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                  >
                    Acompanhar candidaturas
                  </button>
                </div>
              ) : !hasSavedResume ? (
                <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 space-y-3.5">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {candidate
                        ? 'Complete seu currículo para enviar'
                        : 'Cadastre seu currículo gratuitamente'}
                    </p>
                    <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                      {candidate
                        ? `Olá, ${candidate.fullName}! Salve seu currículo primeiro para liberar a candidatura com 1 clique nesta vaga.`
                        : `Para se candidatar em ${job.company}, preencha e salve seu currículo digital no portal ou entre com sua conta Google.`}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => onGoToResumes(job.id)}
                      className="w-full min-h-[44px] px-4 bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold rounded-xl transition-colors cursor-pointer"
                    >
                      {candidate ? 'Preencher currículo agora' : 'Cadastrar currículo agora'}
                    </button>
                    {!candidate && onSignInGoogle && (
                      <button
                        type="button"
                        onClick={async () => {
                          await onSignInGoogle();
                        }}
                        className="w-full min-h-[42px] px-4 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                      >
                        Já tenho currículo · Entrar com Google
                      </button>
                    )}
                  </div>
                </div>
              ) : !showCustomForm ? (
                <div className="space-y-4">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1">
                    <p className="text-[11px] font-medium text-slate-500">
                      Currículo selecionado para envio
                    </p>
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {chosenResume?.fullName || candidate?.fullName}
                    </p>
                    <p className="text-xs text-slate-600 truncate">
                      {chosenResume?.email || candidate?.email}
                    </p>
                  </div>

                  {candidateResumes.length > 1 && (
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Escolher currículo salvo
                      </label>
                      <select
                        value={chosenResume?.id || selectedResumeId}
                        onChange={(e) => setSelectedResumeId(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-red-600"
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

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleApply()}
                    className="w-full min-h-[46px] px-5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-bold rounded-xl transition-colors cursor-pointer"
                  >
                    {submitting ? 'Enviando currículo...' : 'Candidatar-se com 1 clique'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCustomForm(true)}
                    className="w-full text-center text-xs font-medium text-slate-600 hover:text-slate-900 underline underline-offset-2 cursor-pointer"
                  >
                    Alterar dados ou adicionar mensagem ao RH
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApply} className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Nome completo *
                    </label>
                    <input
                      type="text"
                      required
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-red-600"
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
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-red-600"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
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
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-red-600"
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
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-red-600"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Mensagem breve (opcional)
                    </label>
                    <textarea
                      rows={2}
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                      placeholder="Ex.: Tenho disponibilidade imediata."
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-red-600"
                    />
                  </div>
                  <div className="space-y-2 pt-1">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full min-h-[44px] px-4 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-bold rounded-xl transition-colors cursor-pointer"
                    >
                      {submitting ? 'Enviando...' : 'Confirmar candidatura'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCustomForm(false)}
                      className="w-full text-center text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      Voltar ao envio em 1 clique
                    </button>
                  </div>
                </form>
              )}

              {feedback && (
                <p
                  role="status"
                  className={`text-xs sm:text-sm ${
                    feedback.type === 'success' ? 'text-emerald-700 font-semibold' : 'text-red-700'
                  }`}
                >
                  {feedback.message}
                </p>
              )}

              <div className="pt-3 border-t border-slate-100">
                <a
                  href={buildJobWhatsAppShareUrl(job)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[40px] px-4 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Compartilhar vaga no WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Company Summary Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 p-1.5 flex items-center justify-center overflow-hidden shrink-0">
                  {companyLogoUrl ? (
                    <img
                      src={companyLogoUrl}
                      alt={`Logo de ${job.company}`}
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <Building2 className="w-5 h-5 text-slate-500" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {job.hiringCompany && job.hiringCompany.trim().toLowerCase() !== job.company.trim().toLowerCase()
                      ? 'Anunciada por'
                      : 'Empresa anunciante'}
                  </p>
                  <h3 className="font-display text-base font-bold text-slate-900 break-words mt-0.5">
                    {job.company}
                  </h3>
                  {job.company.trim().toLowerCase() === 'rh olímpia' && !job.hiringCompany && (
                    <p className="text-[11px] font-medium text-teal-800 mt-0.5">
                      Intermediação para empresa parceira
                    </p>
                  )}
                  <p className="text-xs text-slate-500 mt-0.5 break-words">
                    {job.companySector} · {job.city}, SP
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                {resolveCompanyDescription(job.company, companyProfile?.description)}
              </p>

              <a
                href={buildCompanyPath(job.company)}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectCompany(job.company);
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors tabular-nums"
              >
                <span>
                  Ver página da empresa
                  {companyOpenJobsCount > 0
                    ? ` (${companyOpenJobsCount} ${companyOpenJobsCount === 1 ? 'vaga' : 'vagas'})`
                    : ''}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </aside>
        </div>

        {/* Related Jobs Section */}
        {relatedJobs.length > 0 && (
          <section className="pt-8 border-t border-slate-200 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 mb-1">
                  Continue explorando
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  Outras vagas abertas em Olímpia e região
                </h2>
              </div>
              <a
                href="/vagas"
                onClick={(e) => {
                  e.preventDefault();
                  onExploreAllJobs();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-900 whitespace-nowrap shrink-0"
              >
                <span>Ver todas no mural</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedJobs.map((rel) => (
                <article
                  key={rel.id}
                  className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold text-teal-800 truncate">
                      {rel.category} · {rel.contractType}
                    </p>
                    <h3 className="font-display text-base font-bold text-slate-900 leading-snug">
                      <a
                        href={buildJobPath(rel, undefined, undefined, allActiveJobs)}
                        onClick={(e) => {
                          e.preventDefault();
                          onSelectJob(rel);
                        }}
                        className="hover:text-teal-700 transition-colors"
                      >
                        {rel.title}
                      </a>
                    </h3>
                    <p className="text-xs text-slate-600 truncate">
                      {rel.company} · {rel.city}, SP
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span
                      className={`${
                        /\d/.test(rel.salaryDisplay || '') ? 'font-mono tabular-nums' : 'font-sans'
                      } text-xs font-semibold text-slate-900 truncate`}
                    >
                      {rel.salaryDisplay || 'A combinar'}
                    </span>
                    <a
                      href={buildJobPath(rel, undefined, undefined, allActiveJobs)}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectJob(rel);
                      }}
                      className="text-xs font-bold text-teal-700 hover:text-teal-900 whitespace-nowrap shrink-0"
                    >
                      Ver vaga →
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
