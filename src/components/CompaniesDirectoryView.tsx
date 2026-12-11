import { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowUpRight,
  Briefcase,
  Building2,
  Check,
  MapPin,
  MessageCircle,
  PlusCircle,
  Search,
  Share2,
  ShieldCheck,
  Store,
  X,
} from 'lucide-react';
import {
  IQUEGAMI_BRAND,
  IQUEGAMI_STORES,
  PORTAL_REGIONAL_CITIES_COUNT,
  getCompanyLogo,
  resolveCompanyDescription,
} from '../data/iquegamiStores';
import type { EmployerAccount, Job, PublicCompany } from '../types';
import {
  buildCompanyWhatsAppShareUrl,
  copyTextToClipboard,
  getCompanyDirectUrl,
} from '../utils/urlDeepLink';
import { CompanyRegistrationModal } from './CompanyRegistrationModal';

interface CompaniesDirectoryViewProps {
  jobs: Job[];
  publicCompanies?: PublicCompany[];
  employers?: EmployerAccount[];
  loading?: boolean;
  firebaseUser?: User | null;
  canRegisterCompany?: boolean;
  showRhAccess?: boolean;
  isCompanyOnly?: boolean;
  onSelectCompany: (companyName: string) => void;
  onSelectJob: (job: Job) => void;
  onNavigateBoard: () => void;
  onNavigateRh: () => void;
  onAuthEmployer: (payload: {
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
}

interface DirectoryCompany {
  key: string;
  name: string;
  sector: string;
  city: string;
  cities: string[];
  neighborhood: string;
  description: string;
  logoUrl: string | null;
  profilePhotoUrl: string | null;
  bannerUrl: string | null;
  accentColor: string;
  verified: boolean;
  storesCount: number;
  openJobs: Job[];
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

function CompanyLogoLockup({
  name,
  logoUrl,
  size = 'md',
}: {
  name: string;
  logoUrl: string | null;
  size?: 'md' | 'lg';
}) {
  const [imgError, setImgError] = useState(false);

  if (logoUrl && !imgError) {
    return (
      <img
        src={logoUrl}
        alt={`Logo de ${name}`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="max-h-full max-w-full object-contain"
      />
    );
  }

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <span
      className={`font-display font-bold text-slate-700 tracking-tight ${
        size === 'lg' ? 'text-base' : 'text-sm'
      }`}
    >
      {initials || <Building2 className="w-5 h-5 text-slate-500" aria-hidden="true" />}
    </span>
  );
}

export function CompaniesDirectoryView({
  jobs,
  publicCompanies = [],
  employers = [],
  loading = false,
  firebaseUser,
  canRegisterCompany = true,
  showRhAccess = true,
  isCompanyOnly = false,
  onSelectCompany,
  onSelectJob,
  onNavigateBoard,
  onNavigateRh,
  onAuthEmployer,
}: CompaniesDirectoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('Todas');
  const [selectedSector, setSelectedSector] = useState('Todos');
  const [availabilityFilter, setAvailabilityFilter] = useState<'with_jobs' | 'all'>('with_jobs');
  const [copiedCompanyKey, setCopiedCompanyKey] = useState<string | null>(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  const directoryCompanies = useMemo<DirectoryCompany[]>(() => {
    const map = new Map<string, DirectoryCompany>();

    const publicByNorm = new Map<string, PublicCompany>();
    for (const pc of publicCompanies) {
      const key = pc.companyName.trim().toLowerCase();
      if (key) publicByNorm.set(key, pc);
    }

    const employerByNorm = new Map<string, EmployerAccount>();
    for (const emp of employers) {
      const key = emp.companyName.trim().toLowerCase();
      if (key) employerByNorm.set(key, emp);
    }

    const ensureEntry = (rawName: string, fallback?: Partial<DirectoryCompany>): DirectoryCompany => {
      const key = rawName.trim().toLowerCase();
      const existing = map.get(key);
      if (existing) return existing;

      const pc = publicByNorm.get(key);
      const emp = employerByNorm.get(key);
      const isIquegami = key.includes('iquegami');

      const displayName = emp?.companyName || pc?.companyName || rawName.trim();
      const city = emp?.city || pc?.city || fallback?.city || 'Olímpia';
      const sector =
        emp?.sector ||
        pc?.sector ||
        fallback?.sector ||
        (isIquegami ? 'Supermercados e Varejo Alimentício' : 'Comércio e Serviços');

      const storesCount =
        emp?.stores?.length ||
        pc?.stores?.length ||
        (isIquegami ? IQUEGAMI_STORES.length : 0);

      const entry: DirectoryCompany = {
        key,
        name: displayName,
        sector,
        city,
        cities: city ? [city] : [],
        neighborhood: emp?.neighborhood || pc?.neighborhood || fallback?.neighborhood || '',
        description: resolveCompanyDescription(
          displayName,
          emp?.description || pc?.description || fallback?.description
        ),
        logoUrl: emp?.logoUrl || pc?.logoUrl || fallback?.logoUrl || getCompanyLogo(displayName),
        profilePhotoUrl: emp?.profilePhotoUrl || pc?.profilePhotoUrl || fallback?.profilePhotoUrl || null,
        bannerUrl: emp?.bannerUrl || pc?.bannerUrl || null,
        accentColor: resolveBrandAccentHex(
          emp?.accentColor || pc?.accentColor || (isIquegami ? 'red' : 'teal')
        ),
        verified: Boolean(emp?.verified || pc?.verified || fallback?.verified || isIquegami),
        storesCount,
        openJobs: [],
      };
      map.set(key, entry);
      return entry;
    };

    // 1. Companies actively advertising jobs on the site
    for (const job of jobs) {
      if (job.status !== 'Ativa') continue;
      const targetCompany = job.company.toLowerCase().includes('confidencial')
        ? 'RH Olímpia'
        : job.company;
      const entry = ensureEntry(targetCompany, {
        sector: job.companySector,
        city: job.city,
        neighborhood: job.neighborhood,
        verified: true,
        logoUrl:
          targetCompany === 'RH Olímpia'
            ? '/assets/aistudio/Logo_RH_Portal_Ol_mpia_em_Azul_e_Teal_a2d57807.png'
            : job.companyLogoUrl,
        profilePhotoUrl: job.companyProfilePhotoUrl,
      });
      entry.openJobs.push(job);
      if (job.city && !entry.cities.includes(job.city)) {
        entry.cities.push(job.city);
      }
      if (!entry.logoUrl && job.companyLogoUrl) entry.logoUrl = job.companyLogoUrl;
      if (!entry.profilePhotoUrl && job.companyProfilePhotoUrl) {
        entry.profilePhotoUrl = job.companyProfilePhotoUrl;
      }
      if (job.companyVerified || targetCompany === 'RH Olímpia') entry.verified = true;
    }

    // 2. Include registered showcase / partner companies
    for (const pc of publicCompanies) {
      if (pc.companyName.trim() && !pc.companyName.toLowerCase().includes('confidencial')) {
        ensureEntry(pc.companyName);
      }
    }
    for (const emp of employers) {
      if (emp.companyName.trim() && !emp.companyName.toLowerCase().includes('confidencial')) {
        ensureEntry(emp.companyName);
      }
    }

    // 3. Ensure Founding Partner Iquegami is always listed cleanly
    const hasIquegami = Array.from(map.keys()).some((k) => k.includes('iquegami'));
    if (!hasIquegami) {
      ensureEntry(IQUEGAMI_BRAND.name, {
        sector: 'Supermercados e Varejo Alimentício',
        city: 'Olímpia',
        verified: true,
        logoUrl: IQUEGAMI_BRAND.logoPath,
      });
    }

    return Array.from(map.values()).sort((a, b) => {
      if (b.openJobs.length !== a.openJobs.length) {
        return b.openJobs.length - a.openJobs.length;
      }
      if (b.verified !== a.verified) {
        return b.verified ? 1 : -1;
      }
      return a.name.localeCompare(b.name, 'pt-BR');
    });
  }, [jobs, publicCompanies, employers]);

  const companiesWithOpenJobs = useMemo(
    () => directoryCompanies.filter((c) => c.openJobs.length > 0),
    [directoryCompanies]
  );

  const effectiveAvailability =
    companiesWithOpenJobs.length === 0 ? 'all' : availabilityFilter;

  const availableCities = useMemo(() => {
    const set = new Set<string>();
    for (const comp of directoryCompanies) {
      for (const c of comp.cities) {
        if (c.trim()) set.add(c.trim());
      }
    }
    return ['Todas', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'))];
  }, [directoryCompanies]);

  const availableSectors = useMemo(() => {
    const set = new Set<string>();
    for (const comp of directoryCompanies) {
      if (comp.sector.trim()) set.add(comp.sector.trim());
    }
    return ['Todos', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'))];
  }, [directoryCompanies]);

  const filteredCompanies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return directoryCompanies.filter((comp) => {
      if (effectiveAvailability === 'with_jobs' && comp.openJobs.length === 0) return false;
      if (selectedCity !== 'Todas' && !comp.cities.includes(selectedCity)) return false;
      if (selectedSector !== 'Todos' && comp.sector !== selectedSector) return false;
      if (!q) return true;

      const matchesBasic =
        comp.name.toLowerCase().includes(q) ||
        comp.sector.toLowerCase().includes(q) ||
        comp.city.toLowerCase().includes(q) ||
        comp.description.toLowerCase().includes(q);
      if (matchesBasic) return true;

      return comp.openJobs.some(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.category.toLowerCase().includes(q) ||
          j.city.toLowerCase().includes(q)
      );
    });
  }, [directoryCompanies, effectiveAvailability, selectedCity, selectedSector, searchQuery]);

  const totalOpenJobs = useMemo(
    () => companiesWithOpenJobs.reduce((sum, c) => sum + c.openJobs.length, 0),
    [companiesWithOpenJobs]
  );

  const citiesServedCount = PORTAL_REGIONAL_CITIES_COUNT;

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedCity !== 'Todas' || selectedSector !== 'Todos';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCity('Todas');
    setSelectedSector('Todos');
  };

  const handleCopyCompanyLink = async (comp: DirectoryCompany) => {
    const url = getCompanyDirectUrl(comp.name);
    const copied = await copyTextToClipboard(url);
    if (copied) {
      setCopiedCompanyKey(comp.key);
      window.setTimeout(() => {
        setCopiedCompanyKey((prev) => (prev === comp.key ? null : prev));
      }, 2200);
    }
  };

  const renderCompanyCard = (comp: DirectoryCompany, isSingleLayout = false) => {
    const jobsCount = comp.openJobs.length;
    const previewJobs = comp.openJobs.slice(0, isSingleLayout ? 4 : 3);
    const extraJobsCount = Math.max(jobsCount - previewJobs.length, 0);
    const isCopied = copiedCompanyKey === comp.key;

    return (
      <article
        key={comp.key}
        className={`group relative bg-white border border-slate-200 hover:border-slate-300 rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:shadow-sm ${
          isSingleLayout ? 'lg:flex-row' : ''
        }`}
      >
        {/* Top Brand Accent Hairline */}
        <div
          className="h-1 w-full shrink-0 lg:hidden"
          style={{ backgroundColor: comp.accentColor }}
          aria-hidden="true"
        />
        {!isSingleLayout && (
          <div
            className="hidden lg:block h-1 w-full shrink-0"
            style={{ backgroundColor: comp.accentColor }}
            aria-hidden="true"
          />
        )}

        <div className={`flex-1 flex flex-col justify-between ${isSingleLayout ? 'lg:flex-row' : ''}`}>
          {/* Primary Company Identity & Overview */}
          <div className={`p-5 sm:p-6 flex-1 min-w-0 ${isSingleLayout ? 'lg:pr-8' : ''}`}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <button
                  type="button"
                  onClick={() => onSelectCompany(comp.name)}
                  aria-label={`Abrir página de carreiras de ${comp.name}`}
                  className="w-14 h-14 rounded-xl bg-white border border-slate-200 p-2 flex items-center justify-center overflow-hidden shrink-0 hover:border-slate-300 transition-colors cursor-pointer"
                >
                  <CompanyLogoLockup name={comp.name} logoUrl={comp.logoUrl} />
                </button>

                <div className="min-w-0 pt-0.5">
                  <div className="flex items-start gap-1.5 min-w-0">
                    <h2 className="font-display text-lg font-bold text-slate-900 leading-snug break-words">
                      <button
                        type="button"
                        onClick={() => onSelectCompany(comp.name)}
                        className="text-left hover:text-teal-700 transition-colors cursor-pointer break-words block max-w-full"
                      >
                        {comp.name}
                      </button>
                    </h2>
                    {comp.verified && (
                      <ShieldCheck
                        className="w-4 h-4 text-emerald-600 shrink-0 mt-1"
                        aria-label="Empresa verificada"
                      />
                    )}
                  </div>

                  <p className="text-xs text-slate-500 mt-1 leading-relaxed break-words">
                    {comp.sector}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0 pl-2">
                {loading && jobs.length === 0 ? (
                  <span className="inline-block text-xs font-medium text-slate-400">...</span>
                ) : (
                  <>
                    <p
                      className={`font-mono text-base font-bold tabular-nums leading-none ${
                        jobsCount > 0 ? 'text-teal-700' : 'text-slate-400'
                      }`}
                    >
                      {jobsCount}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500 mt-1 whitespace-nowrap">
                      {jobsCount === 1 ? 'vaga' : 'vagas'}
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Unboxed Metadata Line */}
            <div className="mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 tabular-nums">
              <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <span>
                  {comp.cities.length > 1
                    ? `${comp.city} e +${comp.cities.length - 1} cidades`
                    : `${comp.city}, SP`}
                </span>
              </span>
              {comp.storesCount > 0 && (
                <>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Store className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span>
                      {comp.storesCount} {comp.storesCount === 1 ? 'unidade' : 'unidades'}
                    </span>
                  </span>
                </>
              )}
              {comp.verified && (
                <>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-emerald-700 font-medium">Verificada</span>
                </>
              )}
            </div>

            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mt-3">
              {comp.description}
            </p>

            {/* Open Positions List — Clean Hairline Rows */}
            {previewJobs.length > 0 ? (
              <div className="mt-4 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Vagas abertas
                  </span>
                  {extraJobsCount > 0 && (
                    <button
                      type="button"
                      onClick={() => onSelectCompany(comp.name)}
                      className="text-[11px] font-semibold text-teal-700 hover:text-teal-900 cursor-pointer tabular-nums"
                    >
                      +{extraJobsCount} {extraJobsCount === 1 ? 'vaga' : 'vagas'}
                    </button>
                  )}
                </div>
                <ul className="divide-y divide-slate-100">
                  {previewJobs.map((job) => (
                    <li key={job.id}>
                      <button
                        type="button"
                        onClick={() => onSelectJob(job)}
                        className="w-full text-left flex items-center justify-between gap-3 py-2 -mx-2 px-2 rounded-lg hover:bg-slate-50 transition-colors group/job cursor-pointer"
                      >
                        <span className="text-xs font-medium text-slate-800 group-hover/job:text-teal-800 truncate">
                          {job.title}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
                          <span>{job.city}</span>
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span>{job.contractType}</span>
                          <ArrowUpRight
                            className="w-3 h-3 text-slate-300 group-hover/job:text-teal-700 transition-colors"
                            aria-hidden="true"
                          />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="mt-4 pt-3 border-t border-slate-100">
                <p className="text-xs text-slate-500 leading-relaxed">
                  Página institucional ativa. Acompanhe novas seleções pelo perfil da empresa.
                </p>
              </div>
            )}
          </div>

          {/* Card Footer Actions */}
          <div
            className={`px-5 sm:px-6 py-3.5 border-t border-slate-100 flex items-center justify-between gap-2 ${
              isSingleLayout ? 'lg:border-t-0 lg:border-l lg:w-72 lg:flex-col lg:justify-center lg:items-stretch lg:bg-slate-50/60 shrink-0' : ''
            }`}
          >
            <button
              type="button"
              onClick={() => onSelectCompany(comp.name)}
              className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 px-4 min-h-[40px] text-xs font-bold text-white bg-slate-900 hover:bg-teal-800 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>{jobsCount > 0 ? 'Ver página e vagas' : 'Página da empresa'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <div className={`flex items-center gap-2 ${isSingleLayout ? 'lg:justify-between' : ''}`}>
              <button
                type="button"
                onClick={() => void handleCopyCompanyLink(comp)}
                title={`Copiar link da empresa ${comp.name}`}
                aria-label={`Copiar link da página de ${comp.name}`}
                className="inline-flex items-center justify-center gap-1.5 px-3 min-h-[40px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 text-xs font-medium transition-colors shrink-0 cursor-pointer"
              >
                {isCopied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                ) : (
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span className={isSingleLayout ? '' : 'sr-only'}>
                  {isCopied ? 'Copiado' : 'Copiar link'}
                </span>
              </button>

              <a
                href={buildCompanyWhatsAppShareUrl(comp.name, comp.city)}
                target="_blank"
                rel="noopener noreferrer"
                title={`Compartilhar ${comp.name} no WhatsApp`}
                aria-label={`Compartilhar ${comp.name} no WhatsApp`}
                className="inline-flex items-center justify-center gap-1.5 px-3 min-h-[40px] rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Architectural Editorial Directory Header */}
      <section className="relative bg-[#071d2b] text-white border-b border-slate-800 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            backgroundImage:
              'radial-gradient(circle at 14% 20%, rgba(13, 148, 136, 0.35) 0%, transparent 45%), radial-gradient(circle at 86% 75%, rgba(56, 189, 248, 0.22) 0%, transparent 42%), linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 100% 100%, 48px 48px, 48px 48px',
          }}
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-semibold tracking-wider uppercase text-teal-300">
                Guia de Empresas · Olímpia e Região
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight leading-[1.12] text-balance">
                Empresas que contratam em Olímpia e região
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                Explore páginas oficiais de carreiras, conheça os setores que mais geram empregos e
                acompanhe vagas abertas para candidatura direta sem intermediários.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {canRegisterCompany ? (
                  <button
                    type="button"
                    onClick={() => setShowRegisterModal(true)}
                    className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] text-xs sm:text-sm font-bold bg-teal-400 hover:bg-teal-300 text-slate-950 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Anunciar Minha Empresa</span>
                  </button>
                ) : isCompanyOnly ? (
                  <button
                    type="button"
                    onClick={onNavigateRh}
                    className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] text-xs sm:text-sm font-bold bg-teal-400 hover:bg-teal-300 text-slate-950 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Building2 className="w-4 h-4" aria-hidden="true" />
                    <span>Acessar Área da Empresa</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={onNavigateBoard}
                  className="inline-flex items-center justify-center gap-2 px-4 min-h-[44px] text-xs sm:text-sm font-semibold bg-white/10 hover:bg-white/15 border border-white/20 text-white rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Briefcase className="w-4 h-4" aria-hidden="true" />
                  <span>Ver Mural de Vagas</span>
                </button>
              </div>
            </div>

            {/* Structured 3-Metric Editorial Panel */}
            <div className="lg:col-span-5">
              <div className="grid grid-cols-3 rounded-2xl border border-white/15 bg-white/[0.04] backdrop-blur-xs divide-x divide-white/10">
                <div className="p-4 sm:p-5">
                  <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
                    {loading && jobs.length === 0 ? '—' : companiesWithOpenJobs.length}
                  </p>
                  <p className="text-[11px] sm:text-xs text-slate-300 mt-1.5 leading-snug">
                    {loading && jobs.length === 0
                      ? 'Empresas com vagas'
                      : companiesWithOpenJobs.length === 1
                        ? 'Empresa com vagas'
                        : 'Empresas com vagas'}
                  </p>
                </div>
                <div className="p-4 sm:p-5">
                  <p className="font-mono text-2xl sm:text-3xl font-bold text-teal-300 tabular-nums">
                    {loading && jobs.length === 0 ? '—' : totalOpenJobs}
                  </p>
                  <p className="text-[11px] sm:text-xs text-slate-300 mt-1.5 leading-snug">
                    {loading && jobs.length === 0
                      ? 'Vagas ativas'
                      : totalOpenJobs === 1
                        ? 'Vaga ativa'
                        : 'Vagas ativas'}
                  </p>
                </div>
                <div className="p-4 sm:p-5">
                  <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
                    {citiesServedCount}
                  </p>
                  <p className="text-[11px] sm:text-xs text-slate-300 mt-1.5 leading-snug">
                    Cidades atendidas
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Directory Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Unified Search & Filters Toolbar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por empresa, setor, cidade ou cargo..."
                aria-label="Buscar empresa no guia"
                className="w-full h-11 pl-10 pr-4 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-700 focus:bg-white transition-colors"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                aria-label="Filtrar empresas por cidade"
                className="w-full h-11 px-3.5 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-700 focus:bg-white transition-colors cursor-pointer"
              >
                {availableCities.map((city) => (
                  <option key={city} value={city}>
                    {city === 'Todas' ? 'Todas as cidades' : `${city}, SP`}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedSector}
                onChange={(e) => setSelectedSector(e.target.value)}
                aria-label="Filtrar empresas por setor"
                className="w-full h-11 px-3.5 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-700 focus:bg-white transition-colors cursor-pointer"
              >
                {availableSectors.map((sector) => (
                  <option key={sector} value={sector}>
                    {sector === 'Todos' ? 'Todos os setores' : sector}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 gap-1">
              <button
                type="button"
                onClick={() => setAvailabilityFilter('with_jobs')}
                disabled={companiesWithOpenJobs.length === 0}
                className={`px-3.5 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums disabled:opacity-50 disabled:cursor-not-allowed ${
                  effectiveAvailability === 'with_jobs'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Com vagas abertas ({loading && jobs.length === 0 ? '...' : companiesWithOpenJobs.length})
              </button>
              <button
                type="button"
                onClick={() => setAvailabilityFilter('all')}
                className={`px-3.5 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  effectiveAvailability === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Todas no guia ({directoryCompanies.length})
              </button>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-500 tabular-nums">
              <span>
                Exibindo <strong className="text-slate-900">{filteredCompanies.length}</strong>{' '}
                {filteredCompanies.length === 1 ? 'empresa' : 'empresas'}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:text-red-800 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Limpar filtros</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Loading Skeletons */}
        {loading && directoryCompanies.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 animate-pulse"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 bg-slate-100 rounded-xl shrink-0" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-3/4 bg-slate-100 rounded" />
                    <div className="h-3 w-1/2 bg-slate-100 rounded" />
                  </div>
                </div>
                <div className="h-10 bg-slate-100 rounded-lg" />
                <div className="h-16 bg-slate-100 rounded-lg" />
              </div>
            ))}
          </div>
        ) : filteredCompanies.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
              <Building2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Nenhuma empresa encontrada com esses filtros
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Tente remover os filtros de busca ou visualizar todas as empresas cadastradas no guia.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-4 min-h-[42px] text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition-colors cursor-pointer"
                >
                  Limpar filtros
                </button>
              )}
              {effectiveAvailability === 'with_jobs' && directoryCompanies.length > 0 && (
                <button
                  type="button"
                  onClick={() => setAvailabilityFilter('all')}
                  className="px-4 min-h-[42px] text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 rounded-xl transition-colors cursor-pointer"
                >
                  Ver todas no guia ({directoryCompanies.length})
                </button>
              )}
            </div>
          </div>
        ) : filteredCompanies.length === 1 ? (
          <div>{renderCompanyCard(filteredCompanies[0], true)}</div>
        ) : (
          <div
            className={`grid grid-cols-1 md:grid-cols-2 ${
              filteredCompanies.length >= 3 ? 'lg:grid-cols-3' : ''
            } gap-6`}
          >
            {filteredCompanies.map((comp) => renderCompanyCard(comp, false))}
          </div>
        )}

        {/* Employer Recruitment Callout */}
        {(canRegisterCompany || showRhAccess) && (
          <section className="relative overflow-hidden bg-[#071d2b] border border-slate-800 rounded-2xl p-6 sm:p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div
              className="absolute inset-0 pointer-events-none opacity-25"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 90% 20%, rgba(45, 212, 191, 0.35) 0%, transparent 50%)',
              }}
              aria-hidden="true"
            />
            <div className="relative space-y-2 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                Para empresas e recrutadores
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-balance">
                Sua empresa também contrata em Olímpia e região?
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Cadastre sua empresa gratuitamente para aparecer no Guia de Empresas, publicar vagas
                com página exclusiva de carreiras e triar candidatos em painel Kanban.
              </p>
            </div>
            <div className="relative flex flex-wrap items-center gap-3 shrink-0">
              {canRegisterCompany && (
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(true)}
                  className="inline-flex items-center gap-2 px-5 min-h-[44px] text-xs sm:text-sm font-bold bg-teal-400 hover:bg-teal-300 text-slate-950 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Cadastrar Empresa</span>
                </button>
              )}
              {showRhAccess && (
                <button
                  type="button"
                  onClick={onNavigateRh}
                  className="inline-flex items-center gap-2 px-5 min-h-[44px] text-xs sm:text-sm font-bold bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Building2 className="w-4 h-4" aria-hidden="true" />
                  <span>Acessar Área RH</span>
                </button>
              )}
            </div>
          </section>
        )}
      </div>

      {canRegisterCompany && (
        <CompanyRegistrationModal
          open={showRegisterModal}
          onClose={() => setShowRegisterModal(false)}
          firebaseUser={firebaseUser}
          onAuthEmployer={onAuthEmployer}
          onSuccessRedirect={onNavigateRh}
        />
      )}
    </div>
  );
}
