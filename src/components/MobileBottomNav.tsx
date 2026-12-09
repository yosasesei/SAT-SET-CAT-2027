import { BookOpen, Home, Lock, ShieldCheck, Trophy, Zap } from 'lucide-react';
import type { AppRoute } from './Navbar';

interface MobileBottomNavProps {
  activeRoute: AppRoute;
  isAuthenticated: boolean;
  examLocked?: boolean;
  onNavigate: (route: AppRoute) => void;
}

const MOBILE_TABS: Array<{
  id: AppRoute;
  label: string;
  icon: typeof Home;
  requiresAuth?: boolean;
}> = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'materi', label: 'Materi', icon: BookOpen },
  { id: 'mini', label: 'Mini', icon: Zap, requiresAuth: true },
  { id: 'cat', label: 'CAT', icon: ShieldCheck, requiresAuth: true },
  { id: 'leaderboard', label: 'Peringkat', icon: Trophy },
];

export function MobileBottomNav({
  activeRoute,
  isAuthenticated,
  examLocked = false,
  onNavigate,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Navigasi bawah aplikasi seluler"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#A4B8AA]/15 bg-[#0F1613]/95 backdrop-blur-md md:hidden pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeRoute === tab.id;
          const isLocked = Boolean(tab.requiresAuth && !isAuthenticated);
          const isDisabled = examLocked && tab.id !== activeRoute;

          return (
            <button
              key={tab.id}
              type="button"
              disabled={isDisabled}
              onClick={() => onNavigate(tab.id)}
              aria-label={isLocked ? `${tab.label} (Perlu Login)` : tab.label}
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                isActive ? 'text-[#E6CB7A]' : 'text-[#8DA294] hover:text-[#F2F4EF]'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-[2px] w-8 rounded-b-full bg-[#D4AF37]"
                />
              )}
              <span className="relative inline-flex items-center justify-center">
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                {isLocked && (
                  <Lock
                    className=" -right-2 -top-1 absolute h-2.5 w-2.5 text-[#D4AF37]"
                    aria-hidden="true"
                  />
                )}
              </span>
              <span className="leading-none">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
