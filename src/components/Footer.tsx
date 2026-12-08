import { useState } from 'react';
import { ExternalLink, Lock } from 'lucide-react';
import { IQUEGAMI_BRAND, PORTAL_BRAND } from '../data/iquegamiStores';
import type { ActiveTab } from './Header';

interface FooterProps {
  onNavigate: (tab: ActiveTab) => void;
  onOpenRhAccess: () => void;
  onOpenCookiePreferences?: () => void;
  isCompanyOnly?: boolean;
  isCandidateOnly?: boolean;
}

export function Footer({
  onNavigate,
  onOpenRhAccess,
  onOpenCookiePreferences,
  isCompanyOnly = false,
  isCandidateOnly = false,
}: FooterProps) {
  const [logoError, setLogoError] = useState(false);

  return (
    <footer className="bg-white border-t border-slate-200 mt-12 md:mt-16 pb-16 md:pb-0 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-200">
          <div className="md:col-span-5 space-y-3">
            {!logoError ? (
              <div className="inline-flex items-center justify-center h-12 w-[144px] overflow-hidden">
                <img
                  src={PORTAL_BRAND.logoPath}
                  alt={PORTAL_BRAND.name}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="h-full max-w-none w-auto object-contain"
                />
              </div>
            ) : (
              <p className="font-display text-lg font-bold text-slate-900">
                {PORTAL_BRAND.name}
              </p>
            )}
            <p className="text-sm text-slate-600 leading-relaxed max-w-md">
              {PORTAL_BRAND.legalName}. {PORTAL_BRAND.slogan}. Portal de empresas para empresas e
              profissionais em busca de novas oportunidades e crescimento na região de Olímpia e interior paulista.
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              Cidades integradas: Olímpia · Bebedouro · Catanduva · Barretos · Guaraci · Severínia · São José do Rio Preto e região.
            </p>
            <p className="text-xs text-slate-500">
              Site oficial:{' '}
              <a
                href={PORTAL_BRAND.website}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-teal-700 hover:underline"
              >
                rholimpia.com.br
              </a>
              {' · '}
              E-mail:{' '}
              <a
                href={`mailto:${PORTAL_BRAND.contactEmail}`}
                className="font-semibold text-teal-700 hover:underline"
              >
                {PORTAL_BRAND.contactEmail}
              </a>
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-900">
              {isCompanyOnly ? 'Oportunidades no Portal' : 'Portal do Candidato'}
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <a
                  href="/vagas"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('vagas');
                  }}
                  className="hover:text-red-700 transition-colors cursor-pointer"
                >
                  Vagas Abertas
                </a>
              </li>
              {!isCompanyOnly && (
                <>
                  <li>
                    <a
                      href="/curriculos"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('curriculos');
                      }}
                      className="hover:text-red-700 transition-colors cursor-pointer"
                    >
                      Meu Currículo
                    </a>
                  </li>
                  <li>
                    <a
                      href="/candidato"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('candidato');
                      }}
                      className="hover:text-red-700 transition-colors cursor-pointer"
                    >
                      Minhas Candidaturas
                    </a>
                  </li>
                </>
              )}
              <li>
                <a
                  href="/blog"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('blog');
                  }}
                  className="hover:text-teal-700 transition-colors cursor-pointer"
                >
                  Blog e Guias de Carreira
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-900">Empresas & Parceiros</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('inicio');
                  }}
                  className="hover:text-teal-700 transition-colors cursor-pointer"
                >
                  Página Inicial do Portal
                </a>
              </li>
              <li>
                <a
                  href="/empresas"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('empresas');
                  }}
                  className="hover:text-teal-700 transition-colors cursor-pointer"
                >
                  Guia de Empresas
                </a>
              </li>
              <li>
                <a
                  href="/sobre"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('sobre');
                  }}
                  className="hover:text-teal-700 transition-colors cursor-pointer"
                >
                  Sobre o RH Olímpia
                </a>
              </li>
              <li>
                <a
                  href="/fale-conosco"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('fale-conosco');
                  }}
                  className="hover:text-teal-700 transition-colors cursor-pointer"
                >
                  Fale Conosco
                </a>
              </li>
              {!isCandidateOnly && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenRhAccess}
                    className="hover:text-teal-700 transition-colors cursor-pointer"
                  >
                    Área Corporativa / RH
                  </button>
                </li>
              )}
              <li>
                <a
                  href={IQUEGAMI_BRAND.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-red-700 transition-colors text-xs text-slate-500 pt-1"
                >
                  <span>Parceiro fundador: {IQUEGAMI_BRAND.name}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p>
              © {new Date().getFullYear()} {PORTAL_BRAND.legalName}. Todos os direitos reservados.
            </p>
            <span className="text-slate-300 hidden sm:inline">|</span>
            <a
              href="/privacidade"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('privacidade');
              }}
              className="hover:text-slate-900 transition-colors cursor-pointer font-medium"
            >
              Política de Privacidade
            </a>
            <span className="text-slate-300">|</span>
            <a
              href="/termos"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('termos');
              }}
              className="hover:text-slate-900 transition-colors cursor-pointer font-medium"
            >
              Termos de Uso
            </a>
            <span className="text-slate-300">|</span>
            <a
              href="/fale-conosco"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('fale-conosco');
              }}
              className="hover:text-slate-900 transition-colors cursor-pointer font-medium"
            >
              Fale Conosco
            </a>
            <span className="text-slate-300">|</span>
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 transition-colors font-medium"
            >
              Sitemap
            </a>
            {onOpenCookiePreferences && (
              <>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={onOpenCookiePreferences}
                  className="hover:text-slate-900 transition-colors cursor-pointer font-medium"
                >
                  Preferências de Cookies
                </button>
              </>
            )}
          </div>
          {!isCandidateOnly && (
            <button
              type="button"
              onClick={onOpenRhAccess}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <Lock className="w-3 h-3" aria-hidden="true" />
              <span>Acesso Restrito RH</span>
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
