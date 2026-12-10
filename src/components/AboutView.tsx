import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import {
  PORTAL_BRAND,
  PORTAL_REGIONAL_CITIES,
  PORTAL_REGIONAL_CITIES_COUNT,
} from '../data/iquegamiStores';
import type { ActiveTab } from './Header';

interface AboutViewProps {
  onBack: () => void;
  onNavigate: (tab: ActiveTab) => void;
  openJobsCount: number;
  companiesCount: number;
}

export function AboutView({
  onBack,
  onNavigate,
  openJobsCount,
  companiesCount,
}: AboutViewProps) {
  return (
    <div className="min-h-screen bg-slate-50 py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-900 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Voltar ao Portal</span>
          </button>
          <p className="text-xs font-medium text-slate-500">
            Institucional · Transparência e Compromisso Regional
          </p>
        </div>

        {/* Hero Section */}
        <header className="bg-gradient-to-r from-slate-900 via-slate-800 to-teal-900 text-white rounded-2xl px-6 sm:px-10 py-10 border border-slate-800 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
            Quem Somos · {PORTAL_BRAND.name}
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-balance max-w-3xl">
            Conectando profissionais e empresas de Olímpia e região com transparência e agilidade
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-3xl">
            O RH Olímpia nasceu para fortalecer o mercado de trabalho local e regional, oferecendo um
            ambiente organizado onde candidatos criam currículos gratuitos e empresas divulgam
            oportunidades reais diretamente com suas equipes de seleção.
          </p>
        </header>

        {/* Regional Indicators */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-1">
            <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">
              {openJobsCount > 0 ? openJobsCount : 'Mural ativo'}
            </p>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-800">
              Vagas Ativas no Mural
            </p>
            <p className="text-xs text-slate-600 leading-relaxed pt-1">
              Oportunidades atualizadas diariamente no comércio, turismo, serviços, indústria e
              administração.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-1">
            <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">
              {companiesCount > 0
                ? `${companiesCount} ${companiesCount === 1 ? 'empresa' : 'empresas'}`
                : `${PORTAL_REGIONAL_CITIES_COUNT} cidades`}
            </p>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-800">
              Empresas & Parceiros
            </p>
            <p className="text-xs text-slate-600 leading-relaxed pt-1">
              Empregadores atuantes em {PORTAL_REGIONAL_CITIES_COUNT} cidades da região de Olímpia e
              interior paulista.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-1">
            <p className="font-display text-2xl font-extrabold text-slate-900">100% Gratuito</p>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-800">
              Para Candidatos
            </p>
            <p className="text-xs text-slate-600 leading-relaxed pt-1">
              Nenhuma cobrança para cadastrar currículo, baixar PDF ou participar de processos seletivos.
            </p>
          </div>
        </section>

        {/* Mission & Pillars */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Nossa missão e atuação regional
              </h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                Atuamos como ponte direta entre talentos e empregadores em{' '}
                <strong>
                  {PORTAL_REGIONAL_CITIES_COUNT} cidades da região:{' '}
                  {PORTAL_REGIONAL_CITIES.join(', ')}
                </strong>
                . Nosso foco é reduzir a distância entre quem precisa trabalhar e as empresas locais
                que geram emprego e renda na região.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Princípios editoriais e de segurança
              </h2>
              <ul className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="w-4 h-4 text-teal-700 shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <span>
                    <strong>Vagas identificadas e reais:</strong> priorizamos transparência nas
                    descrições de cargos, cidade de atuação, modalidade e regime de contratação.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="w-4 h-4 text-teal-700 shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <span>
                    <strong>Proteção de dados (LGPD):</strong> currículos e candidaturas são
                    acessíveis apenas ao próprio candidato autenticado e ao recrutador responsável
                    pela vaga escolhida.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="w-4 h-4 text-teal-700 shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <span>
                    <strong>Educação para o mercado:</strong> mantemos guias gratuitos sobre preparo
                    de currículo, entrevistas e direitos trabalhistas no Blog RH Olímpia.
                  </span>
                </li>
              </ul>
            </section>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-3">
              <a
                href="/vagas"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('vagas');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#0d5c75] hover:bg-[#09485c] text-white rounded-xl transition-colors"
              >
                <Briefcase className="w-4 h-4" aria-hidden="true" />
                <span>Explorar vagas abertas</span>
              </a>
              <a
                href="/blog"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('blog');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-xl transition-colors"
              >
                <BookOpen className="w-4 h-4 text-teal-700" aria-hidden="true" />
                <span>Ler artigos de carreira</span>
              </a>
            </div>
          </div>

          <aside className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-5 h-5 text-teal-700" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Identificação Institucional
                </h2>
              </div>
              <div className="space-y-2.5 text-xs sm:text-sm text-slate-600">
                <p>
                  <strong className="text-slate-900">Portal:</strong> {PORTAL_BRAND.name} (
                  {PORTAL_BRAND.legalName})
                </p>
                <p>
                  <strong className="text-slate-900">CNPJ:</strong> 29.867.837/0001-14
                </p>
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Rua Bernardino de Campos, 120 · Patrimônio de São João Batista, Olímpia – SP
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                  <a
                    href={`mailto:${PORTAL_BRAND.contactEmail}`}
                    className="text-teal-800 font-medium hover:underline"
                  >
                    {PORTAL_BRAND.contactEmail}
                  </a>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                  <a
                    href="https://wa.me/5517997591266"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal-800 font-medium hover:underline"
                  >
                    (17) 99759-1266
                  </a>
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-teal-700" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-slate-900">
                  Documentação e Atendimento
                </h2>
              </div>
              <ul className="space-y-2 text-sm text-slate-700">
                <li>
                  <a
                    href="/privacidade"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('privacidade');
                    }}
                    className="inline-flex items-center gap-1.5 text-teal-800 hover:underline font-medium"
                  >
                    <span>Política de Privacidade (LGPD)</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href="/termos"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('termos');
                    }}
                    className="inline-flex items-center gap-1.5 text-teal-800 hover:underline font-medium"
                  >
                    <span>Termos de Uso do Portal</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href="/fale-conosco"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('fale-conosco');
                    }}
                    className="inline-flex items-center gap-1.5 text-teal-800 hover:underline font-medium"
                  >
                    <span>Central de Atendimento (Fale Conosco)</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
