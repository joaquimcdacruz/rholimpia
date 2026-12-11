import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Briefcase,
  LayoutGrid,
  List,
  MapPin,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { PORTAL_BRAND, getCompanyLogo } from '../data/iquegamiStores';
import type { Application, CandidateProfile, Job, PublicCompany } from '../types';
import {
  CATEGORY_OPTIONS,
  formatRelativeDate,
  formatShortDate,
  getJobStatusMeta,
} from '../utils/formatters';
import { buildJobPath } from '../utils/urlSlug';
import { ShareJobButton } from './ShareJobButton';

interface JobsBoardProps {
  jobs: Job[];
  allActiveJobs?: Job[];
  availableCategories?: string[];
  publicCompanies?: PublicCompany[];
  totalPortalJobs: number;
  loading: boolean;
  jobsError?: string | null;
  onRetryLoadJobs?: () => void;
  searchQuery: string;
  selectedCity: string;
  selectedCategory: string;
  selectedContract: string;
  selectedModality: string;
  selectedCompanyFilter: string | null;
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
  onGoToResumes: (pendingJobId?: string) => void;
  onToggleSaveJob: (jobId: string) => Promise<void>;
  onOpenJob: (job: Job) => void;
  onSelectCompany?: (companyName: string) => void;
}

type SortOrder = 'relevance' | 'newest' | 'az';

export function JobsBoard({
  jobs,
  allActiveJobs,
  availableCategories,
  publicCompanies = [],
  totalPortalJobs,
  loading,
  jobsError = null,
  onRetryLoadJobs,
  searchQuery,
  selectedCity,
  selectedCategory,
  selectedContract,
  selectedModality,
  selectedCompanyFilter,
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
  onGoToResumes,
  onToggleSaveJob,
  onOpenJob,
  onSelectCompany,
}: JobsBoardProps) {
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');

  const activeFilterCount =
    (selectedCity !== 'Todas' ? 1 : 0) +
    (selectedContract !== 'Todos' ? 1 : 0) +
    (selectedModality !== 'Todas' ? 1 : 0);

  const sortedJobs = useMemo(() => {
    const copy = [...jobs];
    if (sortOrder === 'newest' || sortOrder === 'relevance') {
      return copy.sort((a, b) => {
        if (sortOrder === 'relevance' && a.featured !== b.featured) {
          return a.featured ? -1 : 1;
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    }
    if (sortOrder === 'az') {
      return copy.sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
    }
    return copy;
  }, [jobs, sortOrder]);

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
    const emailToCheck = (candidate?.email || '').trim().toLowerCase();
    if (!emailToCheck) return undefined;
    return applications.find(
      (a) => a.jobId === jobId && a.candidateEmail.trim().toLowerCase() === emailToCheck
    );
  };

  const poolForSlug = allActiveJobs && allActiveJobs.length > 0 ? allActiveJobs : sortedJobs;

  const { cityFilterOptions, contractFilterOptions, modalityFilterOptions } = useMemo(() => {
    const cityCounts = new Map<string, number>();
    const contractCounts = new Map<string, number>();
    const modalityCounts = new Map<string, number>();

    for (const job of poolForSlug) {
      const city = String(job.city || '').trim();
      if (city) cityCounts.set(city, (cityCounts.get(city) ?? 0) + 1);

      const contract = String(job.contractType || '').trim();
      if (contract) contractCounts.set(contract, (contractCounts.get(contract) ?? 0) + 1);

      const modality = String(job.modality || '').trim();
      if (modality) modalityCounts.set(modality, (modalityCounts.get(modality) ?? 0) + 1);
    }

    const cities = Array.from(cityCounts.entries())
      .sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'))
      .map(([name, count]) => ({ value: name, label: `${name} (${count})` }));
    if (selectedCity !== 'Todas' && !cityCounts.has(selectedCity)) {
      cities.push({ value: selectedCity, label: `${selectedCity} (0)` });
    }

    const contracts = Array.from(contractCounts.entries())
      .sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'))
      .map(([name, count]) => ({ value: name, label: `Contrato: ${name} (${count})` }));
    if (selectedContract !== 'Todos' && !contractCounts.has(selectedContract)) {
      contracts.push({ value: selectedContract, label: `Contrato: ${selectedContract} (0)` });
    }

    const modalities = Array.from(modalityCounts.entries())
      .sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'))
      .map(([name, count]) => ({ value: name, label: `Modalidade: ${name} (${count})` }));
    if (selectedModality !== 'Todas' && !modalityCounts.has(selectedModality)) {
      modalities.push({ value: selectedModality, label: `Modalidade: ${selectedModality} (0)` });
    }

    return {
      cityFilterOptions: [{ value: 'Todas', label: 'Cidade: Todas' }, ...cities],
      contractFilterOptions: [{ value: 'Todos', label: 'Contrato: Todos' }, ...contracts],
      modalityFilterOptions: [{ value: 'Todas', label: 'Modalidade: Todas' }, ...modalities],
    };
  }, [poolForSlug, selectedCity, selectedContract, selectedModality]);

  return (
    <section id="mural-vagas" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Mural de Vagas · {PORTAL_BRAND.name}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Filtre por departamento, cidade ou regime e clique em qualquer vaga para abrir a página
            completa da oportunidade.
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
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                viewMode === 'list'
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
            <option value="newest">Mais recentes</option>
            <option value="relevance">Destaques primeiro</option>
            <option value="az">Ordem alfabética (A–Z)</option>
          </select>

          <p className="text-sm font-medium text-slate-700 tabular-nums shrink-0">
            {loading
              ? 'Carregando vagas...'
              : jobsError
                ? 'Falha ao carregar vagas'
                : `${sortedJobs.length} ${sortedJobs.length === 1 ? 'vaga encontrada' : 'vagas encontradas'}`}
          </p>
        </div>
      </div>

      {/* Category Segmented Controls */}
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

      {/* Secondary Filter Toolbar */}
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
              placeholder="Filtrar por cargo ou empresa..."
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
              {cityFilterOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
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
            {contractFilterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Modalidade de trabalho"
            value={selectedModality}
            onChange={(e) => onModalityChange(e.target.value)}
            className="border border-slate-200 rounded-xl sm:rounded-lg px-3 min-h-[44px] sm:min-h-0 sm:py-2 text-sm text-slate-800 bg-slate-50 focus:outline-none focus:border-red-600 cursor-pointer"
          >
            {modalityFilterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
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
            Exibindo vagas da empresa: <strong>{selectedCompanyFilter}</strong>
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

      {/* Loading / Error / Empty / Jobs Listing */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" aria-busy="true">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-52 bg-white border border-slate-200 rounded-2xl animate-pulse p-5 space-y-3">
              <div className="h-3 w-24 bg-slate-200 rounded" />
              <div className="h-5 w-3/4 bg-slate-200 rounded" />
              <div className="h-3.5 w-1/2 bg-slate-100 rounded" />
              <div className="h-4 w-1/3 bg-slate-200 rounded mt-4" />
            </div>
          ))}
        </div>
      ) : jobsError ? (
        <div className="bg-white border border-red-200 rounded-2xl p-8 text-center space-y-4">
          <Briefcase className="w-9 h-9 text-red-600 mx-auto" />
          <div className="space-y-1.5">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Não foi possível carregar o mural de vagas
            </h3>
            <p className="text-sm text-slate-600 max-w-lg mx-auto">{jobsError}</p>
          </div>
          {onRetryLoadJobs && (
            <button
              type="button"
              onClick={onRetryLoadJobs}
              className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Tentar carregar novamente
            </button>
          )}
        </div>
      ) : sortedJobs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-4">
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
            const brand = resolveJobBranding(job);
            const jobHref = buildJobPath(job, undefined, undefined, poolForSlug);

            return (
              <article
                key={job.id}
                className={`border rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:border-slate-300 hover:shadow-xs ${statusMeta.cardClass}`}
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
                        <a
                          href={jobHref}
                          onClick={(e) => {
                            e.preventDefault();
                            onOpenJob(job);
                          }}
                          className="hover:text-teal-700 transition-colors"
                        >
                          {job.title}
                        </a>
                      </h3>
                      <div className="flex items-start gap-2 mt-1.5">
                        {brand.logoUrl && (
                          <img
                            src={brand.logoUrl}
                            alt={job.company}
                            referrerPolicy="no-referrer"
                            className="h-4 w-auto max-w-[56px] object-contain shrink-0 mt-0.5"
                          />
                        )}
                        <div className="min-w-0">
                          {onSelectCompany ? (
                            <button
                              type="button"
                              onClick={() => onSelectCompany(job.company)}
                              className="text-xs sm:text-sm font-medium text-slate-700 hover:text-teal-700 break-words cursor-pointer text-left leading-snug"
                            >
                              {job.hiringCompany && job.hiringCompany.trim().toLowerCase() !== job.company.trim().toLowerCase()
                                ? `${job.hiringCompany} (via ${job.company})`
                                : job.company}
                              {job.neighborhood ? ` · ${job.neighborhood}` : ''}
                            </button>
                          ) : (
                            <p className="text-xs sm:text-sm font-medium text-slate-700 break-words leading-snug">
                              {job.hiringCompany && job.hiringCompany.trim().toLowerCase() !== job.company.trim().toLowerCase()
                                ? `${job.hiringCompany} (via ${job.company})`
                                : job.company}
                              {job.neighborhood ? ` · ${job.neighborhood}` : ''}
                            </p>
                          )}
                          {job.company.trim().toLowerCase() === 'rh olímpia' && !job.hiringCompany && (
                            <p className="text-[11px] text-slate-500">
                              Recrutamento para empresa parceira
                            </p>
                          )}
                        </div>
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

                  <p
                    className={`${
                      /\d/.test(job.salaryDisplay) ? 'font-mono tabular-nums' : 'font-sans'
                    } text-sm font-semibold text-slate-900`}
                  >
                    {job.salaryDisplay || 'A combinar'}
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
                    <span>
                      {(job.vacanciesCount ?? 1)}{' '}
                      {(job.vacanciesCount ?? 1) === 1 ? 'vaga' : 'vagas'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatRelativeDate(job.createdAt)}</span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    {applied ? (
                      <span className="text-xs font-semibold text-emerald-700">
                        Candidatura enviada
                      </span>
                    ) : (
                      <span className="text-xs text-slate-500">
                        {job.expiresAt ? `Inscrições até ${formatShortDate(job.expiresAt)}` : 'Página da vaga'}
                      </span>
                    )}
                    <a
                      href={jobHref}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenJob(job);
                      }}
                      className="inline-flex items-center justify-center gap-1 px-4 min-h-[40px] bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl sm:rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Ver vaga</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden">
          {sortedJobs.map((job) => {
            const applied = Boolean(isAlreadyApplied(job.id));
            const isSaved = Boolean(candidate?.savedJobIds?.includes(job.id));
            const statusMeta = getJobStatusMeta(job.status);
            const brand = resolveJobBranding(job);
            const jobHref = buildJobPath(job, undefined, undefined, poolForSlug);

            return (
              <article
                key={job.id}
                className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="space-y-2 min-w-0 flex-1">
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
                    {applied && (
                      <>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="text-emerald-700">Candidatura enviada</span>
                      </>
                    )}
                  </div>

                  <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
                    <a
                      href={jobHref}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenJob(job);
                      }}
                      className="hover:text-teal-700 transition-colors"
                    >
                      {job.title}
                    </a>
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-600">
                    <span className="inline-flex items-center gap-2 font-medium text-slate-800">
                      {brand.logoUrl && (
                        <img
                          src={brand.logoUrl}
                          alt={job.company}
                          referrerPolicy="no-referrer"
                          className="h-4 w-auto max-w-[56px] object-contain shrink-0"
                        />
                      )}
                      <span>
                        {job.hiringCompany && job.hiringCompany.trim().toLowerCase() !== job.company.trim().toLowerCase()
                          ? `${job.hiringCompany} (via ${job.company})`
                          : job.company}
                        {job.company.trim().toLowerCase() === 'rh olímpia' && !job.hiringCompany
                          ? ' · Recrutamento para empresa parceira'
                          : ''}
                      </span>
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span>
                      {job.city}, SP{job.neighborhood ? ` (${job.neighborhood})` : ''}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span>
                      {job.contractType} · {job.modality}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span>
                      {(job.vacanciesCount ?? 1)}{' '}
                      {(job.vacanciesCount ?? 1) === 1 ? 'vaga' : 'vagas'}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span>{formatRelativeDate(job.createdAt)}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between md:justify-end gap-3 shrink-0">
                  <span
                    className={`${
                      /\d/.test(job.salaryDisplay) ? 'font-mono tabular-nums' : 'font-sans'
                    } text-sm font-semibold text-slate-900`}
                  >
                    {job.salaryDisplay || 'A combinar'}
                  </span>

                  <div className="flex items-center gap-1.5">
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
                    <a
                      href={jobHref}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenJob(job);
                      }}
                      className="inline-flex items-center justify-center gap-1 px-4 min-h-[40px] bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Ver vaga</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
