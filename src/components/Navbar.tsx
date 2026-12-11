import { Bot, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { BrandMark } from './BrandMark';
import { PWAInstallButton } from './PWAInstallButton';

export type AppRoute = 'beranda' | 'materi' | 'mini' | 'cat' | 'bank' | 'ai-tutor';

interface NavbarProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  examLocked?: boolean;
}

const NAV_LINKS: Array<{ id: AppRoute; label: string }> = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'materi', label: 'Materi & Kisi' },
  { id: 'mini', label: 'Mini Try Out' },
  { id: 'bank', label: 'Bank Soal' },
  { id: 'ai-tutor', label: 'AI Tutor & Generator' },
];

export function Navbar({ activeRoute, onNavigate, examLocked = false }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (route: AppRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#A4B8AA]/15 bg-[#0F1613]/95 backdrop-blur-sm pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 sm:gap-8 px-4 py-3 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element typographic brand emblem */}
        <button
          type="button"
          onClick={() => handleNav('beranda')}
          aria-label="SAT-SET-CAT Beranda"
          className="transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BrandMark size="sm" />
        </button>

        {/* Zone 2: Navigation links */}
        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-6 lg:gap-7">
          {NAV_LINKS.map((link) => {
            const isActive = activeRoute === link.id;
            return (
              <button
                key={link.id}
                type="button"
                disabled={examLocked && link.id !== activeRoute}
                onClick={() => handleNav(link.id)}
                className={`relative py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37] disabled:opacity-40 disabled:cursor-not-allowed ${
                  isActive
                    ? 'text-[#E6CB7A]'
                    : 'text-[#B8C7BC] hover:text-[#F2F4EF]'
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[14px] h-[2px] bg-[#D4AF37]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Install App + AI Generator CTA + mobile toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <PWAInstallButton compact />

          <button
            type="button"
            disabled={examLocked && activeRoute !== 'ai-tutor'}
            onClick={() => handleNav('ai-tutor')}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/50 bg-[#1E2B25] px-3.5 py-2 text-xs font-semibold text-[#E6CB7A] hover:bg-[#293A32] cursor-pointer"
          >
            <Bot className="h-4 w-4 text-[#D4AF37]" />
            <span>AI Soal Baru</span>
          </button>

          <button
            type="button"
            disabled={examLocked && activeRoute !== 'cat'}
            onClick={() => handleNav('cat')}
            className={`px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6CB7A] disabled:opacity-50 ${
              activeRoute === 'cat'
                ? 'bg-[#E6CB7A] text-[#0F1613]'
                : 'bg-[#D4AF37] text-[#0F1613] hover:bg-[#E6CB7A]'
            }`}
          >
            Try Out CAT
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden items-center justify-center rounded-lg border border-[#A4B8AA]/20 bg-[#16201C] p-2 text-[#E5ECE7] hover:border-[#D4AF37]/50 cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="border-t border-[#A4B8AA]/15 bg-[#16201C] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = activeRoute === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  disabled={examLocked && link.id !== activeRoute}
                  onClick={() => handleNav(link.id)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#1E2B25] text-[#E6CB7A]'
                      : 'text-[#C7D4CB] hover:bg-[#1E2B25]/60'
                  }`}
                >
                  <span>{link.label}</span>
                  {isActive && <span className="text-xs text-[#D4AF37]">Aktif</span>}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
