import { Briefcase, Building2, FileText, Home, LogOut, ShieldCheck, User } from 'lucide-react';
import type { ActiveTab } from './Header';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  isRhMode: boolean;
  isCompanyOnly?: boolean;
  unreadNotificationsCount?: number;
  onNavigate: (tab: ActiveTab) => void;
  onExitRh?: () => void;
}

export function MobileBottomNav({
  activeTab,
  isRhMode,
  isCompanyOnly = false,
  unreadNotificationsCount = 0,
  onNavigate,
  onExitRh,
}: MobileBottomNavProps) {
  if (isRhMode) {
    const rhItems = [
      { id: 'inicio' as const, label: 'Início', icon: Home, active: activeTab === 'inicio' },
      { id: 'empresa' as const, label: 'Área RH', icon: Building2, active: activeTab === 'empresa' },
      { id: 'vagas' as const, label: 'Mural', icon: Briefcase, active: activeTab === 'vagas' },
    ];

    return (
      <nav
        aria-label="Navegação rápida mobile RH"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe print:hidden"
      >
        <div className="grid grid-cols-4 items-center h-14 px-1">
          {rhItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative flex flex-col items-center justify-center min-h-[48px] px-1 transition-colors cursor-pointer ${
                  item.active ? 'text-red-700 font-semibold' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {item.active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 w-7 h-0.5 bg-red-600 rounded-full"
                  />
                )}
                <Icon className="w-5 h-5" strokeWidth={item.active ? 2.4 : 1.9} aria-hidden="true" />
                <span className="text-[10px] tracking-tight mt-0.5 whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => onExitRh?.()}
            className="flex flex-col items-center justify-center min-h-[48px] px-1 text-slate-500 hover:text-red-700 transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5" strokeWidth={1.9} aria-hidden="true" />
            <span className="text-[10px] tracking-tight mt-0.5 whitespace-nowrap">Sair RH</span>
          </button>
        </div>
      </nav>
    );
  }

  const publicItems: {
    id: ActiveTab;
    label: string;
    icon: typeof Home;
    badge?: number;
  }[] = isCompanyOnly
    ? [
        { id: 'inicio', label: 'Início', icon: Home },
        { id: 'vagas', label: 'Vagas', icon: Briefcase },
        { id: 'empresas', label: 'Empresas', icon: Building2 },
        {
          id: 'empresa',
          label: 'Área RH',
          icon: ShieldCheck,
          badge: unreadNotificationsCount,
        },
      ]
    : [
        { id: 'inicio', label: 'Início', icon: Home },
        { id: 'vagas', label: 'Vagas', icon: Briefcase },
        { id: 'empresas', label: 'Empresas', icon: Building2 },
        { id: 'curriculos', label: 'Currículo', icon: FileText },
        {
          id: 'candidato',
          label: 'Conta',
          icon: User,
          badge: unreadNotificationsCount,
        },
      ];

  return (
    <nav
      aria-label="Navegação rápida mobile"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe print:hidden"
    >
      <div className={`grid ${isCompanyOnly ? 'grid-cols-4' : 'grid-cols-5'} items-center h-14 px-1`}>
        {publicItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative flex flex-col items-center justify-center min-h-[48px] px-1 transition-colors cursor-pointer ${
                active ? 'text-red-700 font-semibold' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 w-7 h-0.5 bg-red-600 rounded-full"
                />
              )}
              <span className="relative inline-flex">
                <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} aria-hidden="true" />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-red-600 text-white font-mono text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </span>
              <span className="text-[10px] tracking-tight mt-0.5 whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
