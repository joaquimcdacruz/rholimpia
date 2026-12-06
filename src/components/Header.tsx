import { useState } from 'react';
import { Bell, CheckCheck, LogOut, Menu, MessageCircle, ShieldCheck, X } from 'lucide-react';
import { PORTAL_BRAND } from '../data/iquegamiStores';
import type { NotificationRecord } from '../types';
import { formatDateTimePtBr } from '../utils/formatters';
import { PWAInstallButton } from './PWAInstallButton';

export type ActiveTab =
  | 'inicio'
  | 'vagas'
  | 'empresas'
  | 'candidato'
  | 'curriculos'
  | 'empresa'
  | 'rh-login';

interface HeaderProps {
  activeTab: ActiveTab;
  isRhMode?: boolean;
  isSiteAdmin?: boolean;
  canAccessRh?: boolean;
  isCompanyOnly?: boolean;
  isCandidateOnly?: boolean;
  isAuthenticated?: boolean;
  notifications?: NotificationRecord[];
  onMarkNotificationRead?: (id: string) => Promise<void>;
  onMarkAllNotificationsRead?: () => Promise<void>;
  onOpenNotificationsCenter?: () => void;
  onNavigate: (tab: ActiveTab) => void;
  onRegisterResumeClick: () => void;
  onExitRh?: () => void;
}

export function Header({
  activeTab,
  isRhMode = false,
  isSiteAdmin = false,
  canAccessRh = false,
  isCompanyOnly = false,
  isCandidateOnly = false,
  isAuthenticated = false,
  notifications = [],
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onOpenNotificationsCenter,
  onNavigate,
  onRegisterResumeClick,
  onExitRh,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems: { id: ActiveTab; label: string }[] = isRhMode
    ? [
        { id: 'inicio', label: 'Início' },
        { id: 'empresa', label: 'Área RH' },
        { id: 'vagas', label: 'Ver Mural Público' },
        { id: 'empresas', label: 'Guia de Empresas' },
      ]
    : isCompanyOnly
      ? [
          { id: 'inicio', label: 'Início' },
          { id: 'vagas', label: 'Vagas' },
          { id: 'empresas', label: 'Guia de Empresas' },
        ]
      : [
          { id: 'inicio', label: 'Início' },
          { id: 'vagas', label: 'Vagas' },
          { id: 'empresas', label: 'Guia de Empresas' },
          { id: 'curriculos', label: 'Meu Currículo' },
          { id: 'candidato', label: 'Minhas Candidaturas' },
        ];

  const handleNav = (id: ActiveTab) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200 print:hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-3 md:gap-8">
        {/* Zone 1: RH Olímpia Portal Logo */}
        <button
          type="button"
          onClick={() => handleNav('inicio')}
          aria-label="RH Olímpia — Página inicial"
          className="flex items-center whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700"
        >
          {!logoError ? (
            <span className="inline-flex items-center justify-center h-11 sm:h-12 w-[132px] sm:w-[152px] overflow-hidden">
              <img
                src={PORTAL_BRAND.logoPath}
                alt={PORTAL_BRAND.name}
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-full max-w-none w-auto object-contain"
              />
            </span>
          ) : (
            <div className="flex items-center gap-1.5 font-display font-extrabold tracking-tight">
              <span className="text-xl sm:text-2xl text-slate-900">RH</span>
              <span className="px-2 py-0.5 text-xs font-bold bg-[#0d5c75] text-white rounded">
                OLÍMPIA
              </span>
            </div>
          )}
        </button>

        {/* Zone 2: Single-line navigation links */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-4 lg:gap-6 text-sm font-medium text-slate-600"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-600 ${
                  isActive
                    ? 'border-red-600 text-slate-900 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: PWA Install + Notification Bell + primary action + mobile menu toggle */}
        <div className="flex items-center gap-2.5 shrink-0 relative">
          <div className="hidden sm:block">
            <PWAInstallButton />
          </div>
          {isAuthenticated && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label={`Notificações (${unreadCount} não lidas)`}
                aria-expanded={notifOpen}
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-md bg-red-600 text-white font-mono text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="fixed inset-x-3 top-16 sm:inset-x-auto sm:top-auto sm:absolute sm:right-0 sm:mt-2 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50">
                    <div>
                      <p className="font-display text-sm font-bold text-slate-900">
                        Notificações em tempo real
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {unreadCount > 0
                          ? `${unreadCount} não ${unreadCount === 1 ? 'lida' : 'lidas'}`
                          : 'Tudo atualizado'}
                      </p>
                    </div>
                    {unreadCount > 0 && onMarkAllNotificationsRead && (
                      <button
                        type="button"
                        onClick={() => void onMarkAllNotificationsRead()}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 hover:text-red-800 cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Marcar lidas</span>
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <p className="p-5 text-xs text-slate-500 text-center">
                        Nenhuma notificação recebida até o momento.
                      </p>
                    ) : (
                      notifications.slice(0, 8).map((ntf) => (
                          <div
                            key={ntf.id}
                            className={`p-3.5 space-y-1.5 transition-colors ${
                              ntf.read ? 'bg-white' : 'bg-red-50/40'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-bold text-slate-900 leading-snug">
                                {ntf.title}
                              </p>
                              <span className="text-[10px] font-mono text-slate-400 shrink-0">
                                {formatDateTimePtBr(ntf.createdAt)}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                              {ntf.message}
                            </p>
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px]">
                              <span className="inline-flex items-center gap-1 text-slate-500">
                                <MessageCircle className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                                <span>Notificação do portal</span>
                              </span>
                              {!ntf.read && onMarkNotificationRead && (
                                <button
                                  type="button"
                                  onClick={() => void onMarkNotificationRead(ntf.id)}
                                  className="text-[11px] font-semibold text-red-700 hover:underline cursor-pointer"
                                >
                                  Marcar lida
                                </button>
                              )}
                            </div>
                          </div>
                      ))
                    )}
                  </div>

                  {onOpenNotificationsCenter && (
                    <div className="px-4 py-2.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          onOpenNotificationsCenter();
                        }}
                        className="text-xs font-semibold text-red-700 hover:text-red-800 cursor-pointer"
                      >
                        Abrir central de notificações
                      </button>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
                      >
                        Fechar
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {isRhMode ? (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onExitRh?.();
              }}
              className="hidden sm:inline-flex items-center gap-1.5 justify-center px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sair do RH</span>
            </button>
          ) : (
            <div className="hidden sm:flex items-center gap-2 shrink-0">
              {!isCandidateOnly && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleNav(canAccessRh ? 'empresa' : 'rh-login');
                  }}
                  className={`inline-flex items-center gap-1.5 justify-center px-3.5 py-2 text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'rh-login'
                      ? 'border-teal-700 bg-teal-50 text-teal-800'
                      : 'border-slate-300 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-teal-700" aria-hidden="true" />
                  <span>{isSiteAdmin ? 'Painel Admin' : 'Área Empresa'}</span>
                </button>
              )}
              {!isCompanyOnly && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onRegisterResumeClick();
                  }}
                  className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                >
                  Cadastrar Currículo
                </button>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-lg max-h-[calc(100dvh-3.5rem)] overflow-y-auto">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3.5 min-h-[44px] flex items-center rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-red-50 text-red-700 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2.5 border-t border-slate-100 space-y-2.5">
            <PWAInstallButton compact />
            {isRhMode ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onExitRh?.();
                }}
                className="w-full px-4 min-h-[44px] text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
              >
                Sair do RH
              </button>
            ) : (
              <>
                {!isCandidateOnly && (
                  <button
                    type="button"
                    onClick={() => handleNav(canAccessRh ? 'empresa' : 'rh-login')}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-teal-700" aria-hidden="true" />
                    <span>{isSiteAdmin ? 'Painel Admin' : 'Área Empresa'}</span>
                  </button>
                )}
                {!isCompanyOnly && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onRegisterResumeClick();
                    }}
                    className="w-full px-4 min-h-[44px] text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors cursor-pointer"
                  >
                    Cadastrar Currículo
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
