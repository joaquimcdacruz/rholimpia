import { useMemo, useState } from 'react';
import { Building2, MapPin, ShieldCheck } from 'lucide-react';
import { IQUEGAMI_BRAND, IQUEGAMI_STORES, getCompanyLogo } from '../data/iquegamiStores';
import type { CompanySummary, Job } from '../types';
import { CITY_OPTIONS } from '../utils/formatters';

interface SectorsAndCompaniesProps {
  jobs: Job[];
  companies: CompanySummary[];
  mode: 'preview' | 'full-companies';
  onSelectCity: (city: string) => void;
  onSelectCompany: (companyName: string) => void;
}

export function SectorsAndCompanies({
  jobs,
  companies,
  onSelectCity,
  onSelectCompany,
}: SectorsAndCompaniesProps) {
  const [storeCityFilter, setStoreCityFilter] = useState('Todas');
  const [companySearch, setCompanySearch] = useState('');

  const filteredStores = useMemo(() => {
    return IQUEGAMI_STORES.filter((store) => {
      if (storeCityFilter !== 'Todas' && store.city !== storeCityFilter) return false;
      if (companySearch.trim()) {
        const q = companySearch.trim().toLowerCase();
        return (
          store.name.toLowerCase().includes(q) ||
          store.city.toLowerCase().includes(q) ||
          store.neighborhood.toLowerCase().includes(q) ||
          store.address.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [storeCityFilter, companySearch]);

  const filteredCompanies = companies.filter((c) => {
    if (!companySearch.trim()) return true;
    const q = companySearch.trim().toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.sector.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      {/* Registered Hiring Companies */}
      {filteredCompanies.length > 0 && (
        <section>
          <div className="mb-6">
            <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
              Empresas com Vagas Publicadas
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Selecione uma empresa parceira para filtrar suas oportunidades diretamente no mural.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCompanies.map((company) => {
              const companyLogo = getCompanyLogo(company.name);
              return (
                <div
                  key={company.name}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 shadow-xs"
                >
                  <div>
                    {companyLogo ? (
                      <div className="h-9 mb-3 flex items-center">
                        <img
                          src={companyLogo}
                          alt={company.name}
                          className="h-7 w-auto object-contain"
                        />
                      </div>
                    ) : (
                      <div className="w-9 h-9 mb-3 rounded-lg bg-slate-100 flex items-center justify-center">
                        <Building2 className="w-4 h-4 text-slate-500" aria-hidden="true" />
                      </div>
                    )}
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {company.name}
                      </h3>
                      {company.verified && (
                        <ShieldCheck
                          className="w-4 h-4 text-blue-800 shrink-0 mt-0.5"
                          aria-label="Empresa verificada"
                        />
                      )}
                    </div>
                    <p className="text-sm text-slate-600 mt-1">{company.sector}</p>
                    <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      <span>{company.city}, SP</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {company.openJobsCount}{' '}
                        {company.openJobsCount === 1 ? 'vaga aberta' : 'vagas abertas'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-slate-500 truncate max-w-[170px]">
                      {company.categories.join(' · ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectCompany(company.name)}
                      className="text-xs font-semibold text-red-700 hover:text-red-800 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Ver vagas
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 23 Official Stores across 12 Cities — Iquegami Partner Network */}
      <section>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="mb-2">
              <img
                src={IQUEGAMI_BRAND.logoPath}
                alt={IQUEGAMI_BRAND.name}
                className="h-7 w-auto object-contain"
              />
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
              Unidades {IQUEGAMI_BRAND.name} — {IQUEGAMI_BRAND.storesCount} Lojas em{' '}
              {IQUEGAMI_BRAND.citiesCount} Cidades
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Escolha sua cidade ou unidade de preferência da rede parceira para acompanhar
              oportunidades próximas a você.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
            <select
              aria-label="Filtrar lojas por cidade"
              value={storeCityFilter}
              onChange={(e) => setStoreCityFilter(e.target.value)}
              className="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-red-600 cursor-pointer"
            >
              {CITY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c === 'Todas' ? 'Todas as 12 cidades (23 lojas)' : c}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={companySearch}
              onChange={(e) => setCompanySearch(e.target.value)}
              placeholder="Buscar nº da loja ou bairro..."
              className="sm:w-64 px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-red-600"
            />
          </div>
        </div>

        {filteredStores.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
            Nenhuma unidade encontrada com esse filtro.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredStores.map((store) => {
              const cityJobsCount = jobs.filter(
                (j) => j.city.toLowerCase() === store.city.toLowerCase()
              ).length;

              return (
                <div
                  key={store.number}
                  className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {store.name}
                      </h3>
                      <span className="font-mono text-xs font-semibold text-blue-800 tabular-nums shrink-0">
                        Loja {String(store.number).padStart(2, '0')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      {store.address} · {store.neighborhood}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                      {store.city}, SP · CEP {store.cep}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 tabular-nums">
                      {cityJobsCount}{' '}
                      {cityJobsCount === 1 ? 'vaga na cidade' : 'vagas na cidade'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectCity(store.city)}
                      className="text-xs font-semibold text-red-700 hover:text-red-800 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Ver vagas em {store.city}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

    </div>
  );
}
