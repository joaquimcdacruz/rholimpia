import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Building2,
  Check,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import { IQUEGAMI_BRAND, IQUEGAMI_STORES, getCompanyLogo } from '../data/iquegamiStores';
import type { EmployerAccount, Job, PublicCompany } from '../types';
import {
  buildCompanyWhatsAppShareUrl,
  copyTextToClipboard,
  getCompanyDirectUrl,
} from '../utils/urlDeepLink';
import { ShareJobButton } from './ShareJobButton';

interface CompanyCareerPageViewProps {
  companyName: string;
  employers?: EmployerAccount[];
  publicCompanies?: PublicCompany[];
  jobs: Job[];
  onBack: () => void;
  onSelectJob: (job: Job) => void;
  onApplyJob: (job: Job) => void;
}

function resolveBrandAccentHex(raw?: string): string {
  const val = (raw || '').trim().toLowerCase();
  if (!val || val === 'red' || val === '#dc2626' || val === '#ff0000') return '#b91c1c';
  if (val === 'teal') return '#0f766e';
  if (val === 'blue') return '#1d4ed8';
  if (val === 'emerald') return '#047857';
  if (val === 'slate') return '#334155';
  if (/^#[0-9a-f]{3,8}$/i.test(val)) return val;
  return '#0f766e';
}

export function CompanyCareerPageView({
  companyName,
  employers = [],
  publicCompanies = [],
  jobs,
  onBack,
  onSelectJob,
  onApplyJob,
}: CompanyCareerPageViewProps) {
  const [storeSearch, setStoreSearch] = useState('');
  const [selectedStoreCity, setSelectedStoreCity] = useState('Todas');
  const [selectedJobCategory, setSelectedJobCategory] = useState('Todas');
  const [logoError, setLogoError] = useState(false);
  const [copiedCompanyLink, setCopiedCompanyLink] = useState(false);

  const normTarget = companyName.trim().toLowerCase();
  const isIquegami = normTarget.includes('iquegami');

  const foundEmployer = employers.find(
    (e) => e.companyName.trim().toLowerCase() === normTarget || e.slug === normTarget
  );
  const foundPublic = publicCompanies.find(
    (p) => p.companyName.trim().toLowerCase() === normTarget || p.slug === normTarget
  );

  const displayName =
    foundEmployer?.companyName ||
    foundPublic?.companyName ||
    (isIquegami ? IQUEGAMI_BRAND.name : companyName);
  const displaySector =
    foundEmployer?.sector ||
    foundPublic?.sector ||
    (isIquegami ? 'Supermercados e Varejo Alimentício' : 'Comércio e Serviços');
  const displayCity = foundEmployer?.city || foundPublic?.city || 'Olímpia';
  const displayDescription =
    foundEmployer?.description ||
    foundPublic?.description ||
    (isIquegami
      ? 'Rede supermercadista com 23 unidades distribuídas em Olímpia e região, oferecendo oportunidades contínuas para operação de loja, logística, atendimento e liderança.'
      : 'Empresa parceira com oportunidades abertas no portal RH Olímpia para candidatura direta e acompanhamento pelo RH.');

  const logoUrl =
    foundEmployer?.logoUrl || foundPublic?.logoUrl || getCompanyLogo(displayName);
  const profilePhotoUrl = foundEmployer?.profilePhotoUrl || foundPublic?.profilePhotoUrl || null;
  const bannerUrl = foundEmployer?.bannerUrl || foundPublic?.bannerUrl || null;
  const brandAccent = resolveBrandAccentHex(
    foundEmployer?.accentColor || foundPublic?.accentColor || (isIquegami ? 'red' : 'teal')
  );
  const isVerified = Boolean(foundEmployer?.verified || foundPublic?.verified || isIquegami);
  const contactEmail = foundEmployer?.contactEmail || (isIquegami ? IQUEGAMI_BRAND.contactEmail : '');
  const contactPhone = foundEmployer?.contactPhone || (isIquegami ? '(17) 3279-0000' : '');

  const registeredStores = foundEmployer?.stores || foundPublic?.stores || [];
  const storesList = isIquegami ? IQUEGAMI_STORES : registeredStores;

  const companyJobs = useMemo(
    () =>
      jobs.filter(
        (j) =>
          j.company.trim().toLowerCase() === displayName.trim().toLowerCase() && j.status === 'Ativa'
      ),
    [jobs, displayName]
  );

  const jobCategories = useMemo(() => {
    const cats = Array.from(new Set(companyJobs.map((j) => j.category)));
    return ['Todas', ...cats];
  }, [companyJobs]);

  const filteredJobs = useMemo(() => {
    if (selectedJobCategory === 'Todas') return companyJobs;
    return companyJobs.filter((j) => j.category === selectedJobCategory);
  }, [companyJobs, selectedJobCategory]);

  const storeCities = useMemo(() => {
    const unique = Array.from(new Set(storesList.map((s) => s.city).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b, 'pt-BR')
    );
    return ['Todas', ...unique];
  }, [storesList]);

  const filteredStores = useMemo(() => {
    const q = storeSearch.trim().toLowerCase();
    return storesList.filter((store) => {
      if (selectedStoreCity !== 'Todas' && store.city !== selectedStoreCity) return false;
      if (!q) return true;
      return (
        store.name.toLowerCase().includes(q) ||
        store.city.toLowerCase().includes(q) ||
        store.neighborhood.toLowerCase().includes(q) ||
        store.address.toLowerCase().includes(q)
      );
    });
  }, [storesList, selectedStoreCity, storeSearch]);

  const uniqueCitiesCount = useMemo(() => {
    const citySet = new Set<string>();
    for (const s of storesList) {
      if (s.city) citySet.add(s.city);
    }
    for (const j of companyJobs) {
      if (j.city) citySet.add(j.city);
    }
    if (citySet.size === 0 && displayCity) citySet.add(displayCity);
    return citySet.size;
  }, [storesList, companyJobs, displayCity]);

  const scrollToJobs = () => {
    document.getElementById('empresa-vagas-abertas')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const showTeamPhoto = Boolean(profilePhotoUrl && profilePhotoUrl !== logoUrl);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Clean Non-Sticky Breadcrumb Bar */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 min-h-[40px] text-xs sm:text-sm font-semibold text-slate-700 hover:text-slate-950 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 rounded-lg px-2 py-1 -ml-2"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Voltar ao Guia de Empresas</span>
          </button>

          <div className="flex items-center gap-2 text-xs text-slate-500 min-w-0">
            <span className="truncate font-medium text-slate-700 hidden sm:inline">
              {displayName}
            </span>
            <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
              /
            </span>
            <span className="whitespace-nowrap shrink-0">Carreiras</span>
          </div>
        </div>
      </div>

      {/* Architectural Cover Backdrop */}
      <div className="relative h-36 sm:h-48 bg-[#071d2b] overflow-hidden">
        {bannerUrl ? (
          <img
            src={bannerUrl}
            alt={`Capa de ${displayName}`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-55"
          />
        ) : (
          <div
            className="w-full h-full"
            style={{
              backgroundImage: `radial-gradient(circle at 18% 30%, ${brandAccent}55 0%, transparent 52%), radial-gradient(circle at 86% 65%, rgba(13, 148, 136, 0.28) 0%, transparent 48%), linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(135deg, #071d2b 0%, #0f172a 60%, #111827 100%)`,
              backgroundSize: '100% 100%, 100% 100%, 48px 48px, 48px 48px, 100% 100%',
            }}
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-transparent"
          aria-hidden="true"
        />
      </div>

      {/* Executive Employer Identity & Overview Card */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-14 sm:-mt-16 relative z-10">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div
            className="h-1 w-full"
            style={{ backgroundColor: brandAccent }}
            aria-hidden="true"
          />

          {/* Top Identity Row */}
          <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0 flex-1">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white border border-slate-200 shadow-xs p-3 flex items-center justify-center overflow-hidden shrink-0">
                {logoUrl && !logoError ? (
                  <img
                    src={logoUrl}
                    alt={`Logo ${displayName}`}
                    referrerPolicy="no-referrer"
                    onError={() => setLogoError(true)}
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <Building2 className="w-9 h-9 text-slate-600" aria-hidden="true" />
                )}
              </div>

              <div className="space-y-2 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500">
                  <span>{displaySector}</span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span>{displayCity}, SP</span>
                  {isVerified && (
                    <>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Empresa verificada</span>
                      </span>
                    </>
                  )}
                </div>

                <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 text-balance">
                  {displayName}
                </h1>
              </div>
            </div>

            {/* Action Rail */}
            <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={scrollToJobs}
                className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] text-xs sm:text-sm font-bold bg-teal-700 hover:bg-teal-800 text-white rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Briefcase className="w-4 h-4" aria-hidden="true" />
                <span className="tabular-nums">
                  {companyJobs.length > 0
                    ? `Ver ${companyJobs.length} ${
                        companyJobs.length === 1 ? 'vaga aberta' : 'vagas abertas'
                      }`
                    : 'Ver oportunidades'}
                </span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={buildCompanyWhatsAppShareUrl(displayName, displayCity)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[40px] text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await copyTextToClipboard(getCompanyDirectUrl(displayName));
                    if (ok) {
                      setCopiedCompanyLink(true);
                      window.setTimeout(() => setCopiedCompanyLink(false), 1800);
                    }
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[40px] text-xs font-semibold text-slate-700 hover:text-slate-950 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedCompanyLink ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                  ) : (
                    <Share2 className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                  )}
                  <span>{copiedCompanyLink ? 'Link copiado' : 'Copiar link'}</span>
                </button>
                {isIquegami && (
                  <a
                    href={IQUEGAMI_BRAND.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[40px] text-xs font-semibold text-slate-700 hover:text-slate-950 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    <Globe className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                    <span>Site oficial</span>
                    <ExternalLink className="w-3 h-3 text-slate-400" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Asymmetric Overview & 2x2 Snapshot Strip */}
          <div className="border-t border-slate-100 grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Sobre a empresa
                </p>
                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-3xl">
                  {displayDescription}
                </p>
              </div>

              {(contactEmail || contactPhone || showTeamPhoto) && (
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
                  {showTeamPhoto && profilePhotoUrl && (
                    <div className="inline-flex items-center gap-2 pr-2">
                      <img
                        src={profilePhotoUrl}
                        alt={`Equipe ${displayName}`}
                        referrerPolicy="no-referrer"
                        className="w-7 h-7 rounded-full object-cover border border-slate-200 shrink-0"
                      />
                      <span className="text-slate-500">RH / Recrutamento</span>
                    </div>
                  )}
                  {contactEmail && (
                    <a
                      href={`mailto:${contactEmail}`}
                      className="inline-flex items-center gap-1.5 hover:text-slate-950 transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      <span>{contactEmail}</span>
                    </a>
                  )}
                  {contactPhone && (
                    <a
                      href={`tel:${contactPhone}`}
                      className="inline-flex items-center gap-1.5 hover:text-slate-950 transition-colors tabular-nums"
                    >
                      <Phone className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      <span>{contactPhone}</span>
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* 2x2 Architectural KPI Grid */}
            <div className="lg:col-span-4 bg-slate-50/75 border-t lg:border-t-0 lg:border-l border-slate-100 grid grid-cols-2 divide-x divide-y divide-slate-200/70">
              <div className="p-5 sm:p-6">
                <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {companyJobs.length}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {companyJobs.length === 1 ? 'Vaga ativa' : 'Vagas ativas'}
                </p>
              </div>
              <div className="p-5 sm:p-6">
                <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {storesList.length > 0 ? storesList.length : 1}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {(storesList.length > 0 ? storesList.length : 1) === 1
                    ? 'Unidade'
                    : 'Unidades'}
                </p>
              </div>
              <div className="p-5 sm:p-6">
                <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {uniqueCitiesCount}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {uniqueCitiesCount === 1 ? 'Cidade atendida' : 'Cidades atendidas'}
                </p>
              </div>
              <div className="p-5 sm:p-6">
                <p
                  className={`font-display text-lg sm:text-xl font-bold ${
                    isVerified ? 'text-emerald-700' : 'text-slate-900'
                  }`}
                >
                  {isVerified ? 'Verificada' : 'Ativa'}
                </p>
                <p className="text-xs text-slate-500 mt-1">Recrutamento direto</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {/* Open Jobs Section */}
        <section id="empresa-vagas-abertas" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 mb-1">
                Oportunidades disponíveis
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Vagas abertas em {displayName}
              </h2>
            </div>

            {jobCategories.length > 2 && (
              <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl max-w-full overflow-x-auto no-scrollbar self-start">
                {jobCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedJobCategory(cat)}
                    className={`px-3 py-1.5 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedJobCategory === cat
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {filteredJobs.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
              <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                <Briefcase className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Nenhuma vaga aberta no momento
              </h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                Esta empresa não possui vagas ativas no portal no momento. Cadastre seu currículo no
                RH Olímpia para participar de futuras seleções.
              </p>
            </div>
          ) : filteredJobs.length === 1 ? (
            /* Single Featured Job Card (prevents orphan 1/3 card on desktop) */
            (() => {
              const job = filteredJobs[0];
              return (
                <article className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:border-slate-300 transition-colors">
                  <div className="space-y-3 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                      <span className="text-teal-800 font-semibold">{job.category}</span>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span>{job.contractType}</span>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span>{job.modality}</span>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span>
                        {job.city}, SP{job.neighborhood ? ` · ${job.neighborhood}` : ''}
                      </span>
                    </div>

                    <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                      <button
                        type="button"
                        onClick={() => onSelectJob(job)}
                        className="text-left hover:text-teal-700 transition-colors cursor-pointer"
                      >
                        {job.title}
                      </button>
                    </h3>

                    <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
                      {job.description}
                    </p>

                    {job.benefits.length > 0 && (
                      <p className="text-xs text-slate-500">
                        Benefícios: {job.benefits.slice(0, 4).join(' · ')}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-100 lg:pl-8 shrink-0">
                    <div className="lg:text-right">
                      <p className="text-[11px] font-medium text-slate-400">Remuneração</p>
                      <p className="font-display text-base font-bold text-slate-900 tabular-nums">
                        {job.salaryDisplay || 'Salário a combinar'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <ShareJobButton job={job} variant="icon" align="right" />
                      <button
                        type="button"
                        onClick={() => onSelectJob(job)}
                        className="px-4 min-h-[40px] text-xs font-semibold text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Ver detalhes
                      </button>
                      <button
                        type="button"
                        onClick={() => onApplyJob(job)}
                        className="inline-flex items-center gap-1.5 px-5 min-h-[40px] text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>Candidatar-se</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })()
          ) : (
            <div
              className={`grid grid-cols-1 md:grid-cols-2 ${
                filteredJobs.length >= 3 ? 'lg:grid-cols-3' : ''
              } gap-5`}
            >
              {filteredJobs.map((job) => (
                <article
                  key={job.id}
                  className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-6 flex flex-col justify-between gap-5 transition-all duration-200 hover:shadow-xs"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-teal-800 truncate">{job.category}</span>
                      <span className="tabular-nums whitespace-nowrap shrink-0">
                        {job.contractType} · {job.modality}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
                        <button
                          type="button"
                          onClick={() => onSelectJob(job)}
                          className="text-left hover:text-teal-700 transition-colors cursor-pointer"
                        >
                          {job.title}
                        </button>
                      </h3>
                      <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {job.city}, SP{job.neighborhood ? ` · ${job.neighborhood}` : ''}
                        </span>
                      </p>
                    </div>

                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-3">
                      {job.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 tabular-nums truncate">
                        {job.salaryDisplay || 'Salário a combinar'}
                      </span>
                      <ShareJobButton job={job} variant="icon" align="right" />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectJob(job)}
                        className="flex-1 min-h-[40px] px-3 text-xs font-semibold text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200/70 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Ver detalhes
                      </button>
                      <button
                        type="button"
                        onClick={() => onApplyJob(job)}
                        className="flex-1 inline-flex items-center justify-center gap-1 px-3 min-h-[40px] text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Candidatar-se</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Stores / Units Directory Section */}
        {storesList.length > 0 && (
          <section className="space-y-6 pt-8 border-t border-slate-200">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 mb-1">
                  Rede de unidades
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                  Lojas e unidades ({filteredStores.length}
                  {filteredStores.length !== storesList.length ? ` de ${storesList.length}` : ''})
                </h2>
              </div>

              <label className="relative w-full lg:w-80">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <span className="sr-only">Buscar loja, cidade ou bairro</span>
                <input
                  type="text"
                  value={storeSearch}
                  onChange={(e) => setStoreSearch(e.target.value)}
                  placeholder="Buscar loja, cidade ou bairro..."
                  className="w-full h-11 pl-10 pr-4 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 text-slate-900 placeholder:text-slate-400"
                />
              </label>
            </div>

            {storeCities.length > 2 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
                {storeCities.map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setSelectedStoreCity(city)}
                    className={`px-3.5 py-1.5 min-h-[38px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedStoreCity === city
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    {city}
                  </button>
                ))}
              </div>
            )}

            {filteredStores.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
                Nenhuma unidade encontrada para o filtro informado.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredStores.map((store, idx) => {
                  const storeKey = 'id' in store ? store.id : 'number' in store ? store.number : idx;
                  const mapQuery = encodeURIComponent(
                    `${store.address}, ${store.neighborhood}, ${store.city} - SP`
                  );
                  return (
                    <div
                      key={storeKey}
                      className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-display text-base font-bold text-slate-900">
                            {store.name}
                          </h3>
                          <span className="text-[11px] font-mono text-slate-500 tabular-nums shrink-0 mt-0.5">
                            {store.city}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {store.address} · {store.neighborhood}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
                        <span className="text-slate-500 font-mono text-[11px] tabular-nums">
                          {store.cep ? `CEP ${store.cep}` : `${store.city}, SP`}
                        </span>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:text-teal-900 transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>Mapa</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
