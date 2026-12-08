import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Bell,
  Briefcase,
  Building2,
  CheckCheck,
  ChevronDown,
  FileText,
  LogIn,
  LogOut,
  Menu,
  MessageCircle,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { PORTAL_BRAND } from '../data/iquegamiStores';
import type { CandidateProfile, EmployerAccount, NotificationRecord } from '../types';
import type { PortalUserRole } from '../services/firestoreData';
import { formatDateTimePtBr } from '../utils/formatters';
import { PWAInstallButton } from './PWAInstallButton';

export type ActiveTab =
  | 'inicio'
  | 'vagas'
  | 'empresas'
  | 'blog'
  | 'sobre'
  | 'candidato'
  | 'curriculos'
  | 'empresa'
  | 'rh-login'
  | 'privacidade'
  | 'termos'
  | 'fale-conosco';

interface HeaderProps {
  activeTab: ActiveTab;
  isRhMode?: boolean;
  isSiteAdmin?: boolean;
  canAccessRh?: boolean;
  isCompanyOnly?: boolean;
  isCandidateOnly?: boolean;
  isAuthenticated?: boolean;
  firebaseUser?: User | null;
  candidate?: CandidateProfile | null;
  activeEmployer?: EmployerAccount | null;
  portalRole?: PortalUserRole;
  notifications?: NotificationRecord[];
  onMarkNotificationRead?: (id: string) => Promise<void>;
  onMarkAllNotificationsRead?: () => Promise<void>;
  onOpenNotificationsCenter?: () => void;
  onNavigate: (tab: ActiveTab) => void;
  onRegisterResumeClick: () => void;
  onExitRh?: () => void;
  onSignOut?: () => Promise<void>;
  onSignIn?: () => Promise<{ ok: boolean; error?: string }>;
}

export function Header({
  activeTab,
  isRhMode = false,
  isSiteAdmin = false,
  canAccessRh = false,
  isCompanyOnly = false,
  isCandidateOnly = false,
  isAuthenticated = false,
  firebaseUser = null,
  candidate = null,
  activeEmployer = null,
  portalRole,
  notifications = [],
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onOpenNotificationsCenter,
  onNavigate,
  onRegisterResumeClick,
  onExitRh,
  onSignOut,
  onSignIn,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const profileRef = useRef<HTMLDivElement | null>(null);
  const notifRef = useRef<HTMLDivElement | null>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!profileOpen && !notifOpen) return;
    const handleOutsideClick = (e: MouseEvent | TouchEvent) => {
      if (profileOpen && profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
      if (notifOpen && notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [profileOpen, notifOpen]);

  const navItems: { id: ActiveTab; label: string }[] = isRhMode
    ? [
        { id: 'inicio', label: 'Início' },
        { id: 'empresa', label: 'Área RH' },
        { id: 'vagas', label: 'Vagas' },
        { id: 'empresas', label: 'Empresas' },
        { id: 'blog', label: 'Blog' },
        { id: 'fale-conosco', label: 'Contato' },
      ]
    : isCompanyOnly
      ? [
          { id: 'inicio', label: 'Início' },
          { id: 'vagas', label: 'Vagas' },
          { id: 'empresas', label: 'Empresas' },
          { id: 'blog', label: 'Blog' },
          { id: 'sobre', label: 'Sobre' },
          { id: 'fale-conosco', label: 'Contato' },
        ]
      : [
          { id: 'inicio', label: 'Início' },
          { id: 'vagas', label: 'Vagas' },
          { id: 'empresas', label: 'Empresas' },
          { id: 'blog', label: 'Blog' },
          { id: 'sobre', label: 'Sobre' },
          { id: 'curriculos', label: 'Currículo' },
          { id: 'fale-conosco', label: 'Contato' },
        ];

  const handleNav = (id: ActiveTab) => {
    onNavigate(id);
    setMobileMenuOpen(false);
    setProfileOpen(false);
  };

  const isCompanyAccount =
    isSiteAdmin || canAccessRh || (portalRole?.isEmployer ?? false) || isCompanyOnly;

  const displayName = isSiteAdmin
    ? 'Administrador RH'
    : isCompanyAccount
      ? activeEmployer?.companyName || firebaseUser?.displayName || 'Empresa Cadastrada'
      : candidate?.fullName || firebaseUser?.displayName || firebaseUser?.email?.split('@')[0] || 'Candidato';

  const userEmail = firebaseUser?.email || '';

  const displayRoleBadge = isSiteAdmin
    ? 'Admin Geral'
    : isCompanyAccount
      ? 'Empresa / RH'
      : 'Candidato';

  const avatarUrl = isCompanyAccount
    ? activeEmployer?.logoUrl || activeEmployer?.profilePhotoUrl || firebaseUser?.photoURL
    : firebaseUser?.photoURL;

  const initialLetter = (displayName || userEmail || 'U').charAt(0).toUpperCase();

  const handleLogoutAction = async () => {
    setProfileOpen(false);
    setMobileMenuOpen(false);
    if (isRhMode && onExitRh) {
      onExitRh();
    } else if (onSignOut) {
      await onSignOut();
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200 print:hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-3 md:gap-8">
        {/* Zone 1: RH Olímpia Portal Logo */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('inicio');
          }}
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
        </a>

        {/* Zone 2: Single-line navigation links */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-3 lg:gap-5 text-sm font-medium text-slate-600"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            const href = item.id === 'inicio' ? '/' : `/${item.id}`;
            return (
              <a
                key={item.id}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-600 ${
                  isActive
                    ? 'border-red-600 text-slate-900 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Actions + Notifications + Logged Profile Display */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0 relative">
          <div className="hidden lg:block">
            <PWAInstallButton />
          </div>

          {/* Notifications Bell */}
          {isAuthenticated && (
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label={`Notificações (${unreadCount} não lidas)`}
                aria-expanded={notifOpen}
                className="relative inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-md bg-red-600 text-white font-mono text-[10px] font-bold flex items-center justify-center tabular-nums shadow-xs">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="fixed inset-x-3 top-16 sm:inset-x-auto sm:top-auto sm:absolute sm:right-0 sm:mt-2 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50">
                    <div>
                      <p className="font-display text-sm font-bold text-slate-900">
                        Notificações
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

          {/* Quick Primary Actions for Non-RH views */}
          {!isRhMode && (
            <div className="hidden sm:flex items-center gap-2">
              {!isCandidateOnly && (
                <button
                  type="button"
                  onClick={() => handleNav(canAccessRh ? 'empresa' : 'rh-login')}
                  className={`inline-flex items-center gap-1.5 justify-center px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                  onClick={() => onRegisterResumeClick()}
                  className="inline-flex items-center justify-center px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                >
                  Cadastrar Currículo
                </button>
              )}
            </div>
          )}

          {/* LOGGED IN USER PROFILE DISPLAY (CANDIDATE OR COMPANY) */}
          {isAuthenticated ? (
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                aria-label="Abrir menu de perfil do usuário"
                className="flex items-center gap-2 p-1 sm:px-2.5 sm:py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 transition-all cursor-pointer shadow-xs"
              >
                {/* User Avatar */}
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs text-white shrink-0 shadow-xs ${
                    isSiteAdmin
                      ? 'bg-gradient-to-tr from-purple-700 to-indigo-600'
                      : isCompanyAccount
                        ? 'bg-gradient-to-tr from-[#0d5c75] to-teal-600'
                        : 'bg-gradient-to-tr from-red-600 to-amber-600'
                  }`}>
                    {isCompanyAccount ? (
                      <Building2 className="w-4 h-4 text-white" aria-hidden="true" />
                    ) : (
                      initialLetter
                    )}
                  </div>
                )}

                {/* Profile Name & Role (desktop view) */}
                <div className="hidden md:flex flex-col text-left leading-tight max-w-[140px] lg:max-w-[170px]">
                  <span className="text-xs font-bold text-slate-900 truncate">
                    {displayName}
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span className="text-[10px] font-semibold text-slate-500 truncate">
                      {displayRoleBadge}
                    </span>
                  </div>
                </div>

                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                    profileOpen ? 'rotate-180 text-slate-700' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {/* Profile Dropdown Popover */}
              {profileOpen && (
                <div className="fixed inset-x-3 top-16 sm:inset-x-auto sm:top-auto sm:absolute sm:right-0 sm:mt-2 sm:w-80 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden divide-y divide-slate-100">
                  {/* Profile Header Info */}
                  <div className="p-4 bg-gradient-to-br from-slate-50 to-slate-100/60 flex items-start gap-3">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={displayName}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0 shadow-xs"
                      />
                    ) : (
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-sm text-white shrink-0 shadow-xs ${
                        isSiteAdmin
                          ? 'bg-gradient-to-tr from-purple-700 to-indigo-600'
                          : isCompanyAccount
                            ? 'bg-gradient-to-tr from-[#0d5c75] to-teal-600'
                            : 'bg-gradient-to-tr from-red-600 to-amber-600'
                      }`}>
                        {isCompanyAccount ? (
                          <Building2 className="w-5 h-5 text-white" aria-hidden="true" />
                        ) : (
                          initialLetter
                        )}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-bold text-slate-900 truncate">
                        {displayName}
                      </p>
                      {userEmail && (
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {userEmail}
                        </p>
                      )}
                      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white border border-slate-200 mt-2 text-[10px] font-semibold text-slate-700 shadow-2xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                        <span>{displayRoleBadge}</span>
                      </div>
                    </div>
                  </div>

                  {/* Profile Contextual Actions */}
                  <div className="p-2 space-y-1">
                    {isCompanyAccount ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleNav('empresa')}
                          className="w-full text-left flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                        >
                          <Building2 className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
                          <span>Painel da Empresa &amp; Gestão RH</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleNav('vagas')}
                          className="w-full text-left flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                        >
                          <Briefcase className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                          <span>Ver Mural Público de Vagas</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleNav('empresas')}
                          className="w-full text-left flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                        >
                          <Building2 className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                          <span>Guia de Empresas</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleNav('curriculos')}
                          className="w-full text-left flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                        >
                          <FileText className="w-4 h-4 text-red-600 shrink-0" aria-hidden="true" />
                          <span>Meu Currículo Cadastrado</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleNav('candidato')}
                          className="w-full text-left flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                        >
                          <Briefcase className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                          <span>Minhas Candidaturas</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleNav('vagas')}
                          className="w-full text-left flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                        >
                          <Briefcase className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                          <span>Mural de Vagas Abertas</span>
                        </button>
                      </>
                    )}
                  </div>

                  {/* Profile Logout Button */}
                  <div className="p-2">
                    <button
                      type="button"
                      onClick={handleLogoutAction}
                      className="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-red-600 shrink-0" aria-hidden="true" />
                      <span>{isRhMode ? 'Sair do RH' : 'Sair da Conta (Logout)'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Login CTA when unauthenticated */
            onSignIn && (
              <button
                type="button"
                onClick={() => void onSignIn()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl transition-colors cursor-pointer shadow-2xs whitespace-nowrap"
              >
                <LogIn className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span>Entrar</span>
              </button>
            )
          )}

          {/* Mobile menu hamburger button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer border border-slate-200"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 shadow-2xl max-h-[calc(100dvh-3.5rem)] overflow-y-auto">
          {/* Mobile User Profile Header Card */}
          {isAuthenticated ? (
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0 shadow-xs"
                  />
                ) : (
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs text-white shrink-0 shadow-xs ${
                    isSiteAdmin
                      ? 'bg-gradient-to-tr from-purple-700 to-indigo-600'
                      : isCompanyAccount
                        ? 'bg-gradient-to-tr from-[#0d5c75] to-teal-600'
                        : 'bg-gradient-to-tr from-red-600 to-amber-600'
                  }`}>
                    {isCompanyAccount ? <Building2 className="w-4 h-4" /> : initialLetter}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-900 truncate">{displayName}</p>
                  <p className="text-[10px] text-slate-500 truncate">{userEmail}</p>
                  <span className="inline-block mt-1 text-[9px] font-semibold text-teal-800 bg-teal-50 border border-teal-200 px-1.5 py-0.2 rounded">
                    {displayRoleBadge}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogoutAction}
                aria-label="Sair da conta"
                className="p-2 text-slate-500 hover:text-red-700 bg-white border border-slate-200 rounded-xl shrink-0 cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-red-600" />
              </button>
            </div>
          ) : (
            onSignIn && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void onSignIn();
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 min-h-[44px] text-sm font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Entrar com Conta Google</span>
              </button>
            )
          )}

          {/* Nav Items */}
          <div className="space-y-1 pt-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              const href = item.id === 'inicio' ? '/' : `/${item.id}`;
              return (
                <a
                  key={item.id}
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full text-left px-3.5 min-h-[44px] flex items-center rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-red-50 text-red-700 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-2">
            <PWAInstallButton compact />
            {!isRhMode && (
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
                    className="w-full px-4 min-h-[44px] text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors cursor-pointer shadow-xs"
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
