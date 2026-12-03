import { useState } from 'react';
import { ArrowLeft, Building2, Briefcase, MapPin, ShieldCheck, Phone, Mail, Globe, ExternalLink } from 'lucide-react';
import { IQUEGAMI_BRAND, IQUEGAMI_STORES, getCompanyLogo } from '../data/iquegamiStores';
import type { EmployerAccount, Job, PublicCompany } from '../types';

interface CompanyCareerPageViewProps {
  companyName: string;
  employers?: EmployerAccount[];
  publicCompanies?: PublicCompany[];
  jobs: Job[];
  onBack: () => void;
  onSelectJob: (job: Job) => void;
  onApplyJob: (job: Job) => void;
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

  const normTarget = companyName.trim().toLowerCase();
  const isIquegami = normTarget.includes('iquegami');

  // Find matching employer or public company record if registered
  const foundEmployer = employers.find(
    (e) => e.companyName.trim().toLowerCase() === normTarget || e.slug === normTarget
  );
  const foundPublic = publicCompanies.find(
    (p) => p.companyName.trim().toLowerCase() === normTarget || p.slug === normTarget
  );

  const displayName =
    foundEmployer?.companyName || foundPublic?.companyName || (isIquegami ? IQUEGAMI_BRAND.name : companyName);
  const displaySector =
    foundEmployer?.sector || foundPublic?.sector || (isIquegami ? 'Supermercados e Varejo Alimentício' : 'Comércio e Serviços');
  const displayCity = foundEmployer?.city || foundPublic?.city || (isIquegami ? 'Olímpia' : 'Olímpia');
  const displayDescription =
    foundEmployer?.description ||
    foundPublic?.description ||
    (isIquegami
      ? 'Grande rede supermercadista com unidades em Olímpia, Bebedouro, Catanduva, Barretos e região, oferecendo oportunidades contínuas em diversas funções.'
      : 'Empresa parceira com oportunidades abertas no portal RH Olímpia para candidatura direta.');

  const logoUrl =
    foundEmployer?.logoUrl || foundPublic?.logoUrl || getCompanyLogo(displayName);
  const profilePhotoUrl = foundEmployer?.profilePhotoUrl || foundPublic?.profilePhotoUrl || null;
  const bannerUrl = foundEmployer?.bannerUrl || foundPublic?.bannerUrl || null;
  const accentColor = foundEmployer?.accentColor || foundPublic?.accentColor || '#0d3b52';
  const isVerified = Boolean(foundEmployer?.verified || foundPublic?.verified || isIquegami);
  const contactEmail = foundEmployer?.contactEmail || (isIquegami ? IQUEGAMI_BRAND.contactEmail : '');
  const contactPhone = foundEmployer?.contactPhone || (isIquegami ? '(17) 3279-0000' : '');

  // Stores / Units
  const registeredStores = foundEmployer?.stores || foundPublic?.stores || [];
  const storesList = isIquegami ? IQUEGAMI_STORES : registeredStores;

  // Company jobs
  const companyJobs = jobs.filter(
    (j) => j.company.trim().toLowerCase() === displayName.trim().toLowerCase() && j.status === 'Ativa'
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Top Navigation Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao Portal</span>
          </button>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Página Exclusiva de Carreiras</span>
          </div>
        </div>
      </div>

      {/* Company Banner & Header */}
      <div
        className="relative text-white overflow-hidden shadow-lg"
        style={{ backgroundColor: accentColor }}
      >
        {bannerUrl && (
          <div className="absolute inset-0 opacity-25">
            <img src={bannerUrl} alt="" className="w-full h-full object-cover" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/40 to-transparent" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 relative z-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white shadow-xl p-3 flex items-center justify-center shrink-0 border border-white/20">
                {logoUrl ? (
                  <img src={logoUrl} alt={displayName} className="max-h-full max-w-full object-contain" />
                ) : (
                  <Building2 className="w-10 h-10 text-slate-700" />
                )}
              </div>
              {profilePhotoUrl && (
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-white/30 shadow-xl shrink-0 hidden sm:block">
                  <img src={profilePhotoUrl} alt="Perfil" className="w-full h-full object-cover" />
                </div>
              )}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight">
                    {displayName}
                  </h1>
                  {isVerified && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full border border-emerald-400/30">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Empresa Verificada</span>
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-200 flex flex-wrap items-center gap-3">
                  <span>{displaySector}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-teal-300" />
                    {displayCity}, SP
                  </span>
                  {storesList.length > 0 && (
                    <>
                      <span>•</span>
                      <span>
                        {storesList.length} {storesList.length === 1 ? 'unidade' : 'unidades'}
                      </span>
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {contactEmail && (
                <a
                  href={`mailto:${contactEmail}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl transition-colors backdrop-blur-xs"
                >
                  <Mail className="w-4 h-4 text-teal-300" />
                  <span>{contactEmail}</span>
                </a>
              )}
              {contactPhone && (
                <a
                  href={`tel:${contactPhone}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl transition-colors backdrop-blur-xs"
                >
                  <Phone className="w-4 h-4 text-teal-300" />
                  <span>{contactPhone}</span>
                </a>
              )}
              {isIquegami && (
                <a
                  href={IQUEGAMI_BRAND.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-xl transition-colors shadow-md"
                >
                  <Globe className="w-4 h-4" />
                  <span>Site Oficial</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/15 max-w-4xl">
            <p className="text-sm sm:text-base text-slate-100 leading-relaxed font-normal">
              {displayDescription}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* Open Jobs Section */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 uppercase tracking-wider mb-1">
                <Briefcase className="w-4 h-4" />
                <span>Oportunidades Disponíveis</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Vagas Abertas em {displayName} ({companyJobs.length})
              </h2>
            </div>
          </div>

          {companyJobs.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3 shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Briefcase className="w-6 h-6" />
              </div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Nenhuma vaga aberta no momento
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Esta empresa não possui vagas ativas no portal no momento. Cadastre seu currículo no RH Olímpia para ser lembrado em futuros processos seletivos.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {companyJobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5 shadow-xs hover:shadow-md transition-shadow"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-semibold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200">
                        {job.category}
                      </span>
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        {job.contractType}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-slate-900 hover:text-teal-700 transition-colors">
                        {job.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {job.city}, SP{job.neighborhood ? ` · ${job.neighborhood}` : ''}
                        </span>
                      </p>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {job.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-slate-700">
                      {job.salaryDisplay || 'Salário a combinar'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onApplyJob(job)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white rounded-xl transition-colors cursor-pointer shadow-xs"
                    >
                      <span>Candidatar-se</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stores / Units Directory Section */}
        {storesList.length > 0 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 uppercase tracking-wider mb-1">
                  <MapPin className="w-4 h-4" />
                  <span>Rede de Unidades</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Lojas e Unidades ({storesList.length})
                </h2>
              </div>
              <div className="w-full sm:w-72">
                <input
                  type="text"
                  value={storeSearch}
                  onChange={(e) => setStoreSearch(e.target.value)}
                  placeholder="Buscar loja ou bairro..."
                  className="w-full px-3.5 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-900 placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {storesList
                .filter((store) => {
                  if (!storeSearch.trim()) return true;
                  const q = storeSearch.trim().toLowerCase();
                  return (
                    store.name.toLowerCase().includes(q) ||
                    store.city.toLowerCase().includes(q) ||
                    store.neighborhood.toLowerCase().includes(q) ||
                    store.address.toLowerCase().includes(q)
                  );
                })
                .map((store, idx) => {
                  const storeKey = 'id' in store ? store.id : ('number' in store ? store.number : idx);
                  return (
                    <div
                      key={storeKey}
                      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 shadow-xs"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-base font-bold text-slate-900">
                            {store.name}
                          </h3>
                          <ShieldCheck className="w-4 h-4 text-blue-800 shrink-0 mt-0.5" />
                        </div>
                        <p className="text-xs text-slate-600">
                          {store.address} · {store.neighborhood}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            {store.city}, SP{store.cep ? ` · CEP ${store.cep}` : ''}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
