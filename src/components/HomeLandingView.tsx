import { useState } from 'react';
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
import { BookOpen } from 'lucide-react';
import { BLOG_ARTICLES, type BlogArticle } from '../data/blogArticles';
import { PORTAL_BRAND } from '../data/iquegamiStores';
import { CompanyRegistrationModal } from './CompanyRegistrationModal';
import { PartnerCompaniesSection } from './PartnerCompaniesSection';
import { RecommendationsBanner } from './RecommendationsBanner';
import type { CompanySummary, EmployerAccount, PublicCompany } from '../types';

interface HomeLandingViewProps {
  onNavigate: (
    tab:
      | 'vagas'
      | 'empresas'
      | 'blog'
      | 'sobre'
      | 'curriculos'
      | 'candidato'
      | 'empresa'
      | 'rh-login'
  ) => void;
  onOpenBlogArticle?: (slug: string) => void;
  blogArticles?: BlogArticle[];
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
  employers: EmployerAccount[];
  publicCompanies?: PublicCompany[];
  companies?: CompanySummary[];
  onSelectCompany?: (companyName: string) => void;
  activeEmployer: EmployerAccount | null;
  onSelectEmployer: (emp: EmployerAccount) => void;
  isAdmin: boolean;
  isCompanyOnly?: boolean;
  isCandidateOnly?: boolean;
  firebaseUser?: User | null;
  onOpenRhAccess: () => void;
}

export function HomeLandingView({
  onNavigate,
  onOpenBlogArticle,
  blogArticles = BLOG_ARTICLES,
  onAuthEmployer,
  employers,
  publicCompanies = [],
  companies = [],
  onSelectCompany,
  isCompanyOnly = false,
  isCandidateOnly = false,
  firebaseUser,
}: HomeLandingViewProps) {
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const canRegisterCompany = !isCandidateOnly && !isCompanyOnly;

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#071d2b] via-[#0d3b52] to-[#0a2336] text-white py-10 sm:py-20 px-4 sm:px-6 lg:px-8 shadow-xl">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-900/60 border border-teal-500/40 text-[11px] sm:text-xs font-semibold tracking-wide text-teal-200">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
              <span>{PORTAL_BRAND.name} · Portal de Empresas & Oportunidades</span>
            </div>
            <h1 className="font-display text-[1.9rem] sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.12] text-balance">
              O Portal de Empresas & Talentos de <span className="text-[#38bdf8]">Olímpia e Região</span>
            </h1>
            <p className="text-sm sm:text-lg text-slate-200 font-normal leading-relaxed max-w-2xl">
              Conectamos empresas em busca de profissionais qualificados a candidatos em busca de novas oportunidades.
              Cadastre vagas, gerencie processos com Kanban e receba currículos com indicadores visuais de preenchimento.
            </p>
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('vagas')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 min-h-[48px] text-sm font-bold bg-[#38bdf8] hover:bg-[#0284c7] text-slate-950 hover:text-white rounded-xl transition-all shadow-lg cursor-pointer"
              >
                <Briefcase className="w-4 h-4" />
                <span>Ver Vagas em Aberto</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              {!isCompanyOnly && (
                <button
                  type="button"
                  onClick={() => onNavigate('curriculos')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 min-h-[48px] text-sm font-bold bg-red-600 hover:bg-red-700 text-white rounded-xl transition-all shadow-lg cursor-pointer"
                >
                  <Users className="w-4 h-4" />
                  <span>Cadastrar Currículo</span>
                </button>
              )}
              {isCompanyOnly && (
                <button
                  type="button"
                  onClick={() => onNavigate('empresa')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 min-h-[48px] text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-all cursor-pointer shadow-md"
                >
                  <Building2 className="w-4 h-4" />
                  <span>Publicar / Gerenciar Vagas</span>
                </button>
              )}
              {canRegisterCompany && (
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(true)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 min-h-[48px] text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-all cursor-pointer shadow-md"
                >
                  <Building2 className="w-4 h-4" />
                  <span>Cadastrar Nova Empresa / RH</span>
                </button>
              )}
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
                  <span>Mensagens pré-configuradas com abertura direta no WhatsApp</span>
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
      <PartnerCompaniesSection
        employers={employers}
        publicCompanies={publicCompanies}
        companies={companies}
        canRegisterCompany={canRegisterCompany}
        onSelectCompany={onSelectCompany}
        onFallbackExploreJobs={() => onNavigate('vagas')}
        onOpenRegisterModal={() => setShowRegisterModal(true)}
        onOpenDirectory={() => onNavigate('empresas')}
      />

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
            <h3 className="font-display text-xl font-bold text-slate-900">WhatsApp Direto com Modelos</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              O RH escolhe mensagens pré-configuradas e abre o app do WhatsApp no celular ou o WhatsApp Web no computador com o texto pronto em um clique.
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

      {/* Recomendações para usuários */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RecommendationsBanner />
      </section>

      {/* Editorial Guides Preview for Career Content & AdSense Richness */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-800">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Conteúdo Editorial · Blog RH Olímpia</span>
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Guias de Carreira e Mercado em Olímpia e Região
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="/sobre"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('sobre');
              }}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors"
            >
              Sobre o Portal
            </a>
            <a
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('blog');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors"
            >
              <span>Ver todos os artigos</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {blogArticles.slice(0, 3).map((article) => (
            <article
              key={article.slug}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-4 hover:border-teal-600 transition-colors"
            >
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-teal-800">
                  {article.category} · {article.readingTime}
                </p>
                <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
                  <a
                    href={`/blog/${article.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      if (onOpenBlogArticle) {
                        onOpenBlogArticle(article.slug);
                      } else {
                        onNavigate('blog');
                      }
                    }}
                    className="hover:text-teal-800 transition-colors"
                  >
                    {article.title}
                  </a>
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                  {article.excerpt}
                </p>
              </div>
              <a
                href={`/blog/${article.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  if (onOpenBlogArticle) {
                    onOpenBlogArticle(article.slug);
                  } else {
                    onNavigate('blog');
                  }
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:text-teal-950"
              >
                <span>Ler guia completo</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* Employer Registration / Login Section */}
      {!isCandidateOnly && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-slate-900 via-[#0a2336] to-[#071d2b] rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Portal Corporativo Exclusivo</span>
              </div>
              <h2 className="font-display text-3xl font-bold">É gestor de RH ou empresa de Olímpia e região?</h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Cadastre sua empresa em segundos ou acesse sua Área RH para publicar vagas, gerenciar candidatos no Kanban e abrir conversas no WhatsApp com mensagens prontas.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              {canRegisterCompany && (
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(true)}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-lg transition-colors cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Cadastrar Nova Empresa</span>
                </button>
              )}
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
      )}

      {/* Company Registration Modal */}
      {canRegisterCompany && (
        <CompanyRegistrationModal
          open={showRegisterModal}
          onClose={() => setShowRegisterModal(false)}
          firebaseUser={firebaseUser}
          onAuthEmployer={onAuthEmployer}
          onSuccessRedirect={() => onNavigate('empresa')}
        />
      )}
    </div>
  );
}
