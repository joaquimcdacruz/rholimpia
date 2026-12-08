import { Building2, PlusCircle, ShieldCheck } from 'lucide-react';
import { IQUEGAMI_BRAND, IQUEGAMI_STORES, getCompanyLogo } from '../data/iquegamiStores';
import type { CompanySummary, EmployerAccount, PublicCompany } from '../types';

interface PartnerCompaniesSectionProps {
  employers?: EmployerAccount[];
  publicCompanies?: PublicCompany[];
  companies?: CompanySummary[];
  canRegisterCompany?: boolean;
  onSelectCompany?: (companyName: string) => void;
  onFallbackExploreJobs: () => void;
  onOpenRegisterModal: () => void;
  onOpenDirectory?: () => void;
  className?: string;
}

export function PartnerCompaniesSection({
  employers = [],
  publicCompanies = [],
  companies = [],
  canRegisterCompany = true,
  onSelectCompany,
  onFallbackExploreJobs,
  onOpenRegisterModal,
  onOpenDirectory,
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
    if (!norm || seenNames.has(norm) || norm.includes('confidencial') || pc.id.toLowerCase().includes('confidencial')) continue;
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
      storesCount: pc.stores?.length || (norm.includes('iquegami') ? IQUEGAMI_STORES.length : 0),
    });
  }

  for (const emp of employers) {
    const norm = emp.companyName.trim().toLowerCase();
    if (!norm || seenNames.has(norm) || norm.includes('confidencial') || emp.id.toLowerCase().includes('confidencial')) continue;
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
      storesCount: emp.stores?.length || (norm.includes('iquegami') ? IQUEGAMI_STORES.length : 0),
    });
  }

  for (const comp of companies) {
    const norm = comp.name.trim().toLowerCase();
    if (!norm || seenNames.has(norm) || norm.includes('confidencial')) continue;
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
      storesCount: norm.includes('iquegami') ? IQUEGAMI_STORES.length : 0,
    });
  }

  // Ensure Founding Partner Iquegami Supermercados is always showcased in the portal
  const hasIquegami = dynamicCards.some((c) => c.name.trim().toLowerCase().includes('iquegami'));
  if (!hasIquegami) {
    const iquegamiJobsCount = Array.from(jobsByNormName.entries()).reduce(
      (sum, [name, count]) => (name.includes('iquegami') ? sum + count : sum),
      0
    );
    dynamicCards.unshift({
      id: 'founding-iquegami',
      name: IQUEGAMI_BRAND.name,
      sector: 'Supermercados e Varejo Alimentício',
      city: 'Olímpia',
      description:
        'Grande rede supermercadista com 23 lojas em 12 cidades da região, oferecendo oportunidades contínuas em diversas funções.',
      logo: IQUEGAMI_BRAND.logoPath,
      profilePhoto: null,
      verified: true,
      openJobsCount: iquegamiJobsCount > 0 ? iquegamiJobsCount : undefined,
      storesCount: IQUEGAMI_STORES.length,
    });
  }

  return (
    <section className={className}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold text-teal-700 mb-1">Rede de oportunidades</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Empresas Parceiras &amp; Cadastradas no Portal
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          {onOpenDirectory && (
            <button
              type="button"
              onClick={onOpenDirectory}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-950 bg-white hover:bg-slate-50 border border-slate-300 px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Ver Guia Completo →</span>
            </button>
          )}
          {canRegisterCompany && (
            <button
              type="button"
              onClick={onOpenRegisterModal}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:text-emerald-950 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span>Cadastrar Minha Empresa</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {dynamicCards.map((comp) => (
          <div
            key={comp.id}
            className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:shadow-xs"
          >
            <div
              className="h-1 w-full shrink-0"
              style={{
                backgroundColor: comp.name.toLowerCase().includes('iquegami')
                  ? '#b91c1c'
                  : '#0f766e',
              }}
              aria-hidden="true"
            />
            <div className="p-6 space-y-4 flex-1">
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onSelectCompany ? onSelectCompany(comp.name) : onFallbackExploreJobs()
                  }
                  className="w-14 h-14 rounded-xl bg-white border border-slate-200 p-2 flex items-center justify-center overflow-hidden shrink-0 hover:border-slate-300 transition-colors cursor-pointer"
                >
                  {comp.logo ? (
                    <img
                      src={comp.logo}
                      alt={`Logo de ${comp.name}`}
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <Building2 className="w-5 h-5 text-slate-500" aria-hidden="true" />
                  )}
                </button>
                {typeof comp.openJobsCount === 'number' && comp.openJobsCount > 0 && (
                  <div className="text-right shrink-0">
                    <p className="font-mono text-base font-bold text-teal-700 tabular-nums leading-none">
                      {comp.openJobsCount}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500 mt-1">
                      {comp.openJobsCount === 1 ? 'vaga' : 'vagas'}
                    </p>
                  </div>
                )}
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectCompany ? onSelectCompany(comp.name) : onFallbackExploreJobs()
                    }
                    className="text-left hover:text-teal-700 transition-colors cursor-pointer"
                  >
                    {comp.name}
                  </button>
                </h3>
                <p className="text-xs text-slate-500 mt-1 tabular-nums">
                  {comp.sector} · {comp.city}, SP
                  {comp.storesCount > 0
                    ? ` · ${comp.storesCount} ${comp.storesCount === 1 ? 'unidade' : 'unidades'}`
                    : ''}
                </p>
              </div>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-3">
                {comp.description}
              </p>
            </div>
            <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-3">
              {comp.verified ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Verificada</span>
                </span>
              ) : (
                <span className="text-xs font-medium text-slate-500">No guia</span>
              )}
              <button
                type="button"
                onClick={() =>
                  onSelectCompany ? onSelectCompany(comp.name) : onFallbackExploreJobs()
                }
                className="text-xs font-bold text-teal-700 hover:text-teal-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Acessar carreiras →
              </button>
            </div>
          </div>
        ))}

        {/* Invitation Card for New Companies */}
        {canRegisterCompany && (
          <div className="relative overflow-hidden bg-[#071d2b] border border-slate-800 rounded-2xl p-6 text-white flex flex-col justify-between gap-5">
            <div
              className="absolute inset-0 pointer-events-none opacity-25"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 85% 15%, rgba(45, 212, 191, 0.35) 0%, transparent 55%)',
              }}
              aria-hidden="true"
            />
            <div className="relative space-y-3">
              <div className="w-10 h-10 rounded-xl bg-teal-400/15 text-teal-300 flex items-center justify-center">
                <PlusCircle className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold">Cadastre sua Empresa</h3>
              <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                Anuncie suas vagas, acesse o banco de currículos regional, organize processos em Kanban
                e envie mensagens pelo WhatsApp diretamente aos candidatos.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenRegisterModal}
              className="relative w-full inline-flex items-center justify-center gap-2 px-4 min-h-[42px] text-xs font-bold bg-teal-400 hover:bg-teal-300 text-slate-950 rounded-xl transition-colors cursor-pointer"
            >
              <Building2 className="w-4 h-4" aria-hidden="true" />
              <span>Cadastrar Agora Gratuitamente</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
