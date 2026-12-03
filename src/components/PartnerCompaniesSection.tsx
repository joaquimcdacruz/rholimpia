import { Building2, PlusCircle, ShieldCheck } from 'lucide-react';
import { IQUEGAMI_BRAND, getCompanyLogo } from '../data/iquegamiStores';
import type { CompanySummary, EmployerAccount, PublicCompany } from '../types';

interface PartnerCompaniesSectionProps {
  employers?: EmployerAccount[];
  publicCompanies?: PublicCompany[];
  companies?: CompanySummary[];
  onSelectCompany?: (companyName: string) => void;
  onFallbackExploreJobs: () => void;
  onOpenRegisterModal: () => void;
  className?: string;
}

export function PartnerCompaniesSection({
  employers = [],
  publicCompanies = [],
  companies = [],
  onSelectCompany,
  onFallbackExploreJobs,
  onOpenRegisterModal,
  className = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
}: PartnerCompaniesSectionProps) {
  const seenNames = new Set<string>();
  const jobsByNormName = new Map<string, number>();
  for (const comp of companies) {
    jobsByNormName.set(comp.name.trim().toLowerCase(), comp.openJobsCount);
  }

  const dynamicCards: {
    id: string;
    name: string;
    sector: string;
    city: string;
    description: string;
    logo: string | null;
    profilePhoto: string | null;
    verified: boolean;
    openJobsCount?: number;
    storesCount: number;
  }[] = [];

  for (const pc of publicCompanies) {
    const norm = pc.companyName.trim().toLowerCase();
    if (!norm || norm.includes('iquegami') || seenNames.has(norm)) continue;
    seenNames.add(norm);
    dynamicCards.push({
      id: pc.id,
      name: pc.companyName,
      sector: pc.sector || 'Comércio e Serviços',
      city: pc.city || 'Olímpia',
      description:
        pc.description ||
        'Empresa cadastrada no portal RH Olímpia para divulgação de vagas e recrutamento ativo de candidatos.',
      logo: pc.logoUrl || getCompanyLogo(pc.companyName),
      profilePhoto: pc.profilePhotoUrl || null,
      verified: Boolean(pc.verified),
      openJobsCount: jobsByNormName.get(norm),
      storesCount: pc.stores?.length ?? 0,
    });
  }

  for (const emp of employers) {
    const norm = emp.companyName.trim().toLowerCase();
    if (!norm || norm.includes('iquegami') || seenNames.has(norm)) continue;
    seenNames.add(norm);
    dynamicCards.push({
      id: emp.id,
      name: emp.companyName,
      sector: emp.sector || 'Comércio e Serviços',
      city: emp.city || 'Olímpia',
      description:
        emp.description ||
        'Empresa cadastrada no portal RH Olímpia para divulgação de vagas e recrutamento ativo de candidatos.',
      logo: emp.logoUrl || getCompanyLogo(emp.companyName),
      profilePhoto: emp.profilePhotoUrl || null,
      verified: Boolean(emp.verified),
      openJobsCount: jobsByNormName.get(norm),
      storesCount: emp.stores?.length ?? 0,
    });
  }

  for (const comp of companies) {
    const norm = comp.name.trim().toLowerCase();
    if (!norm || norm.includes('iquegami') || seenNames.has(norm)) continue;
    seenNames.add(norm);
    dynamicCards.push({
      id: comp.name,
      name: comp.name,
      sector: comp.sector || 'Comércio e Serviços',
      city: comp.city || 'Olímpia',
      description:
        'Empresa parceira com oportunidades abertas no portal RH Olímpia para candidatura direta.',
      logo: comp.logoUrl || getCompanyLogo(comp.name),
      profilePhoto: comp.profilePhotoUrl || null,
      verified: Boolean(comp.verified),
      openJobsCount: comp.openJobsCount,
      storesCount: 0,
    });
  }

  return (
    <section className={className}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 uppercase tracking-wider mb-1">
            <Building2 className="w-4 h-4" />
            <span>Rede de Oportunidades</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Empresas Parceiras & Cadastradas no Portal
          </h2>
        </div>
        <button
          type="button"
          onClick={onOpenRegisterModal}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-4 py-2 rounded-xl transition-colors shrink-0 cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Cadastrar Minha Empresa</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Company 1: Iquegami Supermercados (Founding Partner with preserved logo) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5 shadow-xs hover:shadow-md transition-shadow">
          <div className="space-y-4">
            <div className="h-12 flex items-center">
              <img
                src={IQUEGAMI_BRAND.logoPath}
                alt={IQUEGAMI_BRAND.name}
                className="h-9 w-auto object-contain"
              />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                {IQUEGAMI_BRAND.name}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Supermercados e Varejo Alimentício · {IQUEGAMI_BRAND.storesCount} lojas
              </p>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Grande rede supermercadista com unidades em Olímpia, Bebedouro, Catanduva, Barretos e
              região, oferecendo oportunidades contínuas em diversas funções.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Empresa Verificada
            </span>
            <button
              type="button"
              onClick={() => {
                const iquegamiEntry = companies.find((c) =>
                  c.name.toLowerCase().includes('iquegami')
                );
                if (iquegamiEntry && onSelectCompany) {
                  onSelectCompany(iquegamiEntry.name);
                } else {
                  onFallbackExploreJobs();
                }
              }}
              className="text-xs font-bold text-red-700 hover:text-red-800 cursor-pointer"
            >
              Ver vagas abertas →
            </button>
          </div>
        </div>

        {/* Registered companies from publicCompanies / active jobs */}
        {dynamicCards.map((comp) => (
          <div
            key={comp.id}
            className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5 shadow-xs hover:shadow-md transition-shadow"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 h-12">
                {comp.logo ? (
                  <img
                    src={comp.logo}
                    alt={`Logo de ${comp.name}`}
                    className="h-10 max-w-[160px] w-auto object-contain"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-700 text-sm">
                    <Building2 className="w-5 h-5 text-slate-500" />
                  </div>
                )}
                {comp.profilePhoto && (
                  <img
                    src={comp.profilePhoto}
                    alt={`Perfil de ${comp.name}`}
                    className="w-11 h-11 rounded-full object-cover border border-slate-200 shrink-0"
                  />
                )}
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">{comp.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {comp.sector} · {comp.city}, SP
                  {comp.storesCount > 0
                    ? ` · ${comp.storesCount} ${comp.storesCount === 1 ? 'loja' : 'lojas'}`
                    : ''}
                  {comp.openJobsCount
                    ? ` · ${comp.openJobsCount} ${comp.openJobsCount === 1 ? 'vaga' : 'vagas'}`
                    : ''}
                </p>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                {comp.description}
              </p>
            </div>
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              {comp.verified ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Empresa Verificada</span>
                </span>
              ) : (
                <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                  Cadastrada no Portal
                </span>
              )}
              <button
                type="button"
                onClick={() =>
                  onSelectCompany ? onSelectCompany(comp.name) : onFallbackExploreJobs()
                }
                className="text-xs font-bold text-blue-700 hover:text-blue-800 cursor-pointer"
              >
                Ver vagas →
              </button>
            </div>
          </div>
        ))}

        {/* Invitation Card for New Companies */}
        <div className="bg-gradient-to-br from-slate-900 to-teal-950 border border-slate-800 rounded-2xl p-6 text-white flex flex-col justify-between gap-5 shadow-xs">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center">
              <PlusCircle className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold">Cadastre sua Empresa</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Anuncie suas vagas, acesse o banco de currículos regional, organize processos em Kanban
              e envie mensagens pelo WhatsApp diretamente aos candidatos.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenRegisterModal}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-xl transition-colors cursor-pointer shadow-md"
          >
            <Building2 className="w-4 h-4" />
            <span>Cadastrar Agora Gratuitamente</span>
          </button>
        </div>
      </div>
    </section>
  );
}
