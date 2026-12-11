import { useEffect, useState } from 'react';
import { Building2, MapPin, Search } from 'lucide-react';
import { IQUEGAMI_BRAND, PORTAL_BRAND, PORTAL_REGIONAL_CITIES_COUNT } from '../data/iquegamiStores';
import { CITY_OPTIONS } from '../utils/formatters';

interface HeroSectionProps {
  searchQuery: string;
  selectedCity: string;
  onSearchSubmit: (query: string, city: string) => void;
  openJobsCount: number;
  companiesCount?: number;
  loading?: boolean;
  availableCities?: string[];
  quickSearchTerms?: string[];
}

const DEFAULT_QUICK_SEARCH_TERMS = ['Operador de Caixa', 'Padeiro', 'Jovem Aprendiz'];

export function HeroSection({
  searchQuery,
  selectedCity,
  onSearchSubmit,
  openJobsCount,
  companiesCount = 0,
  loading = false,
  availableCities,
  quickSearchTerms,
}: HeroSectionProps) {
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [localCity, setLocalCity] = useState(selectedCity);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    setLocalCity(selectedCity);
  }, [selectedCity]);

  const citySelectOptions =
    availableCities && availableCities.length > 0 ? availableCities : [...CITY_OPTIONS];
  const shortcuts =
    quickSearchTerms && quickSearchTerms.length > 0 ? quickSearchTerms : DEFAULT_QUICK_SEARCH_TERMS;

  const scrollToBoard = () => {
    const board = document.getElementById('mural-vagas');
    if (board) {
      board.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(localQuery, localCity);
    scrollToBoard();
  };

  const handleQuickTerm = (term: string) => {
    setLocalQuery(term);
    onSearchSubmit(term, localCity);
    scrollToBoard();
  };

  return (
    <section className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-10 lg:pt-14 lg:pb-12">
        {/* 2-Column Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-semibold tracking-wide text-teal-800 mb-3">
              {PORTAL_BRAND.name} · Portal de Empresas & Oportunidades · Olímpia e Região
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold tracking-tight text-slate-900 leading-[1.12] text-balance mb-4">
              Encontre vagas abertas nas empresas da nossa região
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mb-7">
              {PORTAL_BRAND.slogan}. Pesquise oportunidades por cargo, empresa ou cidade, envie seu
              currículo gratuitamente e acompanhe cada etapa com o RH.
            </p>

            {/* Integrated Search Bar */}
            <form
              onSubmit={handleSubmit}
              className="bg-slate-50 border border-slate-200 rounded-xl p-2 flex flex-col sm:flex-row gap-2"
            >
              <label className="flex-1 flex items-center gap-2.5 bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 focus-within:border-teal-700 focus-within:ring-2 focus-within:ring-teal-700/15">
                <Search className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                <span className="sr-only">Buscar cargo ou empresa</span>
                <input
                  type="text"
                  value={localQuery}
                  onChange={(e) => setLocalQuery(e.target.value)}
                  placeholder="Cargo, empresa ou setor (ex: caixa, padeiro, aprendiz)"
                  className="w-full text-sm text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-none"
                />
              </label>

              <label className="sm:w-56 flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 focus-within:border-teal-700 focus-within:ring-2 focus-within:ring-teal-700/15">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                <span className="sr-only">Selecionar cidade</span>
                <select
                  value={localCity}
                  onChange={(e) => setLocalCity(e.target.value)}
                  className="w-full text-sm text-slate-900 bg-transparent focus:outline-none cursor-pointer"
                >
                  {citySelectOptions.map((city) => (
                    <option key={city} value={city}>
                      {city === 'Todas' ? 'Todas as cidades' : city}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="submit"
                className="px-6 py-2.5 min-h-[44px] bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
              >
                Buscar vagas
              </button>
            </form>

            {/* Quick Search Shortcuts */}
            {shortcuts.length > 0 && (
              <div className="mt-3.5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
                <span className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
                  Buscas rápidas:
                </span>
                {shortcuts.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => handleQuickTerm(term)}
                    className="px-3 py-1.5 min-h-[36px] text-xs font-medium text-slate-700 bg-slate-100 hover:bg-teal-50 hover:text-teal-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Portal Brand & Partner Companies Container */}
          <div className="lg:col-span-5">
            <div className="h-full min-h-[280px] rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-teal-50/40 p-6 flex flex-col justify-between gap-6">
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-center shadow-xs">
                {!imgError ? (
                  <div className="inline-flex items-center justify-center h-20 sm:h-24 w-full max-w-[280px] px-2">
                    <img
                      src={PORTAL_BRAND.logoPath}
                      alt={PORTAL_BRAND.name}
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="max-h-full max-w-full w-auto h-auto object-contain"
                    />
                  </div>
                ) : (
                  <span className="font-display text-2xl font-extrabold text-slate-900">
                    {PORTAL_BRAND.name}
                  </span>
                )}
              </div>

              <div className="space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                  <span>Empresas Parceiras no Portal</span>
                </p>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-center justify-between gap-3">
                  <img
                    src={IQUEGAMI_BRAND.logoPath}
                    alt={IQUEGAMI_BRAND.name}
                    referrerPolicy="no-referrer"
                    className="h-8 w-auto object-contain shrink-0"
                  />
                  <span className="text-[11px] font-semibold text-slate-600 text-right">
                    {IQUEGAMI_BRAND.storesCount} unidades da rede
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Novas empresas da região podem se cadastrar gratuitamente para divulgar vagas e gerenciar seleções.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Network Snapshot Strip */}
        <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            {loading ? (
              <div
                className="h-8 w-16 bg-slate-200 rounded-md animate-pulse"
                aria-label="Carregando vagas"
              />
            ) : (
              <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {openJobsCount}
              </p>
            )}
            <p className="text-sm text-slate-600 mt-0.5">
              {loading
                ? 'Carregando vagas abertas'
                : openJobsCount === 1
                  ? 'Vaga aberta agora'
                  : 'Vagas abertas agora'}
            </p>
          </div>
          <div>
            {loading ? (
              <div
                className="h-8 w-16 bg-slate-200 rounded-md animate-pulse"
                aria-label="Carregando empresas"
              />
            ) : (
              <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {Math.max(companiesCount, 1)}
              </p>
            )}
            <p className="text-sm text-slate-600 mt-0.5">
              {loading
                ? 'Carregando empresas'
                : Math.max(companiesCount, 1) === 1
                  ? 'Empresa recrutando'
                  : 'Empresas recrutando'}
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {PORTAL_REGIONAL_CITIES_COUNT} cidades
            </p>
            <p className="text-sm text-slate-600 mt-0.5">Olímpia e região atendidas</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              1 clique
            </p>
            <p className="text-sm text-slate-600 mt-0.5">Envio gratuito de currículo</p>
          </div>
        </div>
      </div>
    </section>
  );
}
