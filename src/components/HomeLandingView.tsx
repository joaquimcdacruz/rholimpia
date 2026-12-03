import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  LogIn,
  MessageCircle,
  PlusCircle,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import { IQUEGAMI_BRAND, PORTAL_BRAND, getCompanyLogo } from '../data/iquegamiStores';
import type { CompanySummary, EmployerAccount } from '../types';

interface HomeLandingViewProps {
  onNavigate: (tab: 'vagas' | 'curriculos' | 'candidato' | 'empresa' | 'rh-login') => void;
  onAuthEmployer: (payload: {
    companyName: string;
    cnpj?: string;
    sector?: string;
    city?: string;
    contactName?: string;
    contactEmail: string;
    contactPhone?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  employers: EmployerAccount[];
  companies?: CompanySummary[];
  onSelectCompany?: (companyName: string) => void;
  activeEmployer: EmployerAccount | null;
  onSelectEmployer: (emp: EmployerAccount) => void;
  isAdmin: boolean;
  firebaseUser?: User | null;
  onOpenRhAccess: () => void;
}

export function HomeLandingView({
  onNavigate,
  onAuthEmployer,
  employers,
  companies = [],
  onSelectCompany,
  firebaseUser,
}: HomeLandingViewProps) {
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [sector, setSector] = useState('Supermercados e Varejo Alimentício');
  const [city, setCity] = useState('Olímpia');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formFeedback, setFormFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    if (firebaseUser) {
      if (!contactEmail && firebaseUser.email) {
        setContactEmail(firebaseUser.email);
      }
      if (!contactName && firebaseUser.displayName) {
        setContactName(firebaseUser.displayName);
      }
    }
  }, [firebaseUser]);

  const handleRegisterCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactEmail.trim()) {
      setFormFeedback({ type: 'error', text: 'Preencha o nome da empresa e o e-mail de contato.' });
      return;
    }
    setSubmitting(true);
    setFormFeedback(null);
    const res = await onAuthEmployer({
      companyName,
      cnpj,
      sector,
      city,
      contactName,
      contactEmail,
      contactPhone,
    });
    setSubmitting(false);
    if (res.ok) {
      setFormFeedback({
        type: 'success',
        text: 'Empresa cadastrada e autenticada com sucesso! Redirecionando para a Área RH...',
      });
      setTimeout(() => {
        setShowRegisterModal(false);
        onNavigate('empresa');
      }, 1500);
    } else {
      setFormFeedback({ type: 'error', text: res.error || 'Erro ao cadastrar empresa.' });
    }
  };

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#071d2b] via-[#0d3b52] to-[#0a2336] text-white py-16 sm:py-20 px-4 sm:px-6 lg:px-8 shadow-xl">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-900/60 border border-teal-500/40 text-xs font-semibold tracking-wide text-teal-200">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{PORTAL_BRAND.name} · Portal de Empresas & Oportunidades</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-none">
              O Portal de Empresas & Talentos de <span className="text-[#38bdf8]">Olímpia e Região</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-200 font-normal leading-relaxed max-w-2xl">
              Conectamos empresas em busca de profissionais qualificados a candidatos em busca de novas oportunidades.
              Cadastre vagas, gerencie processos com Kanban e receba currículos com indicadores visuais de preenchimento.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('vagas')}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold bg-[#38bdf8] hover:bg-[#0284c7] text-slate-950 hover:text-white rounded-xl transition-all shadow-lg cursor-pointer"
              >
                <Briefcase className="w-4 h-4" />
                <span>Ver Vagas em Aberto</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('curriculos')}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl transition-all cursor-pointer shadow-md backdrop-blur-xs"
              >
                <Users className="w-4 h-4" />
                <span>Cadastrar Meu Currículo</span>
              </button>
              <button
                type="button"
                onClick={() => setShowRegisterModal(true)}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-all cursor-pointer shadow-md"
              >
                <Building2 className="w-4 h-4" />
                <span>Cadastrar Nova Empresa / RH</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 sm:p-7 space-y-5 shadow-2xl">
              {/* Official Portal Logo Banner */}
              <div className="bg-white rounded-2xl p-4 flex items-center justify-center shadow-md">
                <div className="inline-flex items-center justify-center h-20 w-full max-w-[260px] overflow-hidden">
                  <img
                    src={PORTAL_BRAND.logoPath}
                    alt={PORTAL_BRAND.name}
                    className="h-full max-w-none w-auto object-contain"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="bg-black/25 rounded-2xl p-3.5 border border-white/10">
                  <p className="font-display text-2xl font-extrabold text-[#38bdf8]">B2B & B2C</p>
                  <p className="text-[11px] text-slate-300 mt-0.5">Empresas e Candidatos</p>
                </div>
                <div className="bg-black/25 rounded-2xl p-3.5 border border-white/10">
                  <p className="font-display text-2xl font-extrabold text-emerald-400">100%</p>
                  <p className="text-[11px] text-slate-300 mt-0.5">Gestão em Tempo Real</p>
                </div>
              </div>

              <div className="space-y-2.5 pt-1 text-xs text-slate-200">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Notificações predefinidas e resumos via WhatsApp</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Kanban de currículos e triagem para equipes de RH</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Cada empresa com login e gestão independente</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Showcase of Registered Companies & Founding Partners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
            onClick={() => setShowRegisterModal(true)}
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
                Grande rede supermercadista com unidades em Olímpia, Bebedouro, Catanduva, Barretos e região, oferecendo oportunidades contínuas em diversas funções.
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
                    onNavigate('vagas');
                  }
                }}
                className="text-xs font-bold text-red-700 hover:text-red-800 cursor-pointer"
              >
                Ver vagas abertas →
              </button>
            </div>
          </div>

          {/* Other registered employers or public hiring companies dynamically */}
          {(() => {
            const seenNames = new Set<string>(['iquegami']);
            const dynamicCards: {
              id: string;
              name: string;
              sector: string;
              city: string;
              description: string;
              logo: string | null;
              openJobsCount?: number;
            }[] = [];

            for (const emp of employers) {
              const norm = emp.companyName.trim().toLowerCase();
              if (norm.includes('iquegami') || seenNames.has(norm)) continue;
              seenNames.add(norm);
              dynamicCards.push({
                id: emp.id,
                name: emp.companyName,
                sector: emp.sector || 'Comércio e Serviços',
                city: emp.city || 'Olímpia',
                description:
                  emp.description ||
                  'Empresa cadastrada no portal RH Olímpia para divulgação de vagas e recrutamento ativo de candidatos.',
                logo: getCompanyLogo(emp.companyName),
              });
            }

            for (const comp of companies) {
              const norm = comp.name.trim().toLowerCase();
              if (norm.includes('iquegami') || seenNames.has(norm)) continue;
              seenNames.add(norm);
              dynamicCards.push({
                id: comp.name,
                name: comp.name,
                sector: comp.sector || 'Comércio e Serviços',
                city: comp.city || 'Olímpia',
                description:
                  'Empresa parceira com oportunidades abertas no portal RH Olímpia para candidatura direta.',
                logo: getCompanyLogo(comp.name),
                openJobsCount: comp.openJobsCount,
              });
            }

            return dynamicCards.slice(0, 4).map((comp) => (
              <div
                key={comp.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5 shadow-xs hover:shadow-md transition-shadow"
              >
                <div className="space-y-4">
                  <div className="h-12 flex items-center">
                    {comp.logo ? (
                      <img
                        src={comp.logo}
                        alt={comp.name}
                        className="h-9 w-auto object-contain"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-700 text-sm">
                        <Building2 className="w-5 h-5 text-slate-500" />
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      {comp.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {comp.sector} · {comp.city}, SP
                      {comp.openJobsCount
                        ? ` · ${comp.openJobsCount} ${comp.openJobsCount === 1 ? 'vaga' : 'vagas'}`
                        : ''}
                    </p>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {comp.description}
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                    Cadastrada no Portal
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onSelectCompany ? onSelectCompany(comp.name) : onNavigate('vagas')
                    }
                    className="text-xs font-bold text-blue-700 hover:text-blue-800 cursor-pointer"
                  >
                    Ver vagas →
                  </button>
                </div>
              </div>
            ));
          })()}

          {/* Invitation Card for New Companies */}
          <div className="bg-gradient-to-br from-slate-900 to-teal-950 border border-slate-800 rounded-2xl p-6 text-white flex flex-col justify-between gap-5 shadow-xs">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center">
                <PlusCircle className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold">Cadastre sua Empresa</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Anuncie suas vagas, acesse o banco de currículos regional, organize processos em Kanban e envie mensagens pelo WhatsApp diretamente aos candidatos.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowRegisterModal(true)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-xl transition-colors cursor-pointer shadow-md"
            >
              <Building2 className="w-4 h-4" />
              <span>Cadastrar Agora Gratuitamente</span>
            </button>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <h2 className="font-display text-3xl font-bold text-slate-900">
            Tudo o que você precisa para crescer profissionalmente ou recrutar talentos
          </h2>
          <p className="text-sm text-slate-600">
            O RH Olímpia foi desenvolvido com tecnologia avançada para garantir agilidade e transparência em todos os processos seletivos.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
              <Briefcase className="w-6 h-6" />
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900">Mural de Vagas em Grade</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Explore vagas abertas organizadas em formato de grade e ordenadas pelas mais recentes primeiro. Filtre por cidade, categoria, modalidade e regime.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
              <MessageCircle className="w-6 h-6" />
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900">Notificações WhatsApp</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              O RH pode enviar mensagens predefinidas ou resumos diretamente para o WhatsApp do candidato com apenas um clique, agilizando entrevistas e testes.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
              <Building2 className="w-6 h-6" />
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900">Área de Empresas & RH</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Cada empresa tem seu próprio painel com Kanban de currículos, publicação de vagas, anotações e gestão completa dos seus candidatos.
            </p>
          </div>
        </div>
      </section>

      {/* Employer Registration / Login Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-slate-900 via-[#0a2336] to-[#071d2b] rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Portal Corporativo Exclusivo</span>
            </div>
            <h2 className="font-display text-3xl font-bold">É gestor de RH ou empresa de Olímpia e região?</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Cadastre sua empresa em segundos ou acesse sua Área RH para publicar vagas, gerenciar candidatos no Kanban e enviar notificações via WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setShowRegisterModal(true)}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-lg transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Cadastrar Nova Empresa</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('empresa')}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold bg-white text-slate-900 hover:bg-slate-100 rounded-xl shadow-lg transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Acessar Área RH</span>
            </button>
          </div>
        </div>
      </section>

      {/* Company Registration Modal */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 sm:p-8 space-y-6 animate-in fade-in zoom-in-95 duration-150 text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    Cadastrar Nova Empresa
                  </h3>
                  <p className="text-xs text-slate-500">
                    Crie sua conta corporativa para gerenciar vagas e candidatos
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowRegisterModal(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            {formFeedback && (
              <div
                className={`p-3.5 rounded-xl text-xs font-medium ${
                  formFeedback.type === 'error'
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                }`}
              >
                {formFeedback.text}
              </div>
            )}

            {firebaseUser ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between text-xs text-emerald-900">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Conectado com Google: <strong>{firebaseUser.email}</strong>
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-emerald-700 bg-white px-2 py-0.5 rounded-full border border-emerald-200">
                  Autenticado
                </span>
              </div>
            ) : (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-start gap-2.5 text-xs text-blue-900">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-blue-950">Acesso Corporativo com Google</p>
                  <p className="text-[11px] text-blue-800 mt-0.5 leading-relaxed">
                    Ao confirmar, você se conectará com sua conta Google para vincular e gerenciar a nova empresa com total segurança.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleRegisterCompany} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nome da Empresa / Razão Social *
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Ex: Supermercados Exemplo Ltda"
                  className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-red-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">CNPJ</label>
                  <input
                    type="text"
                    value={cnpj}
                    onChange={(e) => setCnpj(e.target.value)}
                    placeholder="00.000.000/0001-00"
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-red-600 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Cidade Principal</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Olímpia, SP"
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Setor / Atividade</label>
                <input
                  type="text"
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  placeholder="Ex: Supermercados e Varejo Alimentício"
                  className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-red-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nome do Responsável</label>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Seu Nome"
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Telefone / WhatsApp</label>
                  <input
                    type="text"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="(17) 99999-9999"
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-red-600 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">E-mail de Acesso (RH) *</label>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="rh@suaempresa.com.br"
                  className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-red-600"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  className="px-4 py-2.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-xl shadow-md transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'Cadastrando e autenticando...'
                    : firebaseUser
                    ? 'Cadastrar e Acessar Área RH'
                    : 'Conectar Google e Cadastrar Empresa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
