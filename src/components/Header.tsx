import { useEffect, useState } from 'react';
import { getRoutePath, handleSpaClick, RouteId } from '../data/worbData';
import { WorbLogo } from './WorbLogo';

interface HeaderProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
}

const NAV_ITEMS: { id: RouteId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'gallery', label: 'WoRB Gallery' },
  { id: 'roadmap', label: 'Roadmap' },
  { id: 'donate', label: 'Donate' },
];

interface HeroHeaderTheme {
  topFade: string;
  foregroundShadow: string;
  inactiveLink: string;
  activeButton: string;
  idleButton: string;
  mobileButton: string;
}

const HERO_HEADER_THEMES: Record<RouteId, HeroHeaderTheme> = {
  home: {
    topFade: 'from-[#020922]/52 via-[#020922]/18 to-transparent',
    foregroundShadow: 'drop-shadow-[0_2px_8px_rgba(2,9,34,0.68)]',
    inactiveLink: 'text-[#dce6ff] border-transparent hover:text-white hover:border-[#a9c7ff]/85',
    activeButton: 'bg-white/25 text-white border-white/80 backdrop-blur-sm shadow-none',
    idleButton:
      'bg-white/14 text-white border-white/50 backdrop-blur-sm shadow-none hover:bg-white/25 hover:border-white',
    mobileButton: 'border-white/50 text-white bg-white/14 backdrop-blur-sm hover:border-white',
  },
  about: {
    topFade: 'from-[#6e2000]/48 via-[#6e2000]/16 to-transparent',
    foregroundShadow: 'drop-shadow-[0_2px_8px_rgba(65,18,0,0.65)]',
    inactiveLink: 'text-[#fff0e3] border-transparent hover:text-white hover:border-[#ffd2ad]/90',
    activeButton: 'bg-white/28 text-white border-white/85 backdrop-blur-sm shadow-none',
    idleButton:
      'bg-white/16 text-white border-white/55 backdrop-blur-sm shadow-none hover:bg-white/28 hover:border-white',
    mobileButton: 'border-white/55 text-white bg-white/16 backdrop-blur-sm hover:border-white',
  },
  projects: {
    topFade: 'from-[#020922]/45 via-[#020922]/14 to-transparent',
    foregroundShadow: 'drop-shadow-[0_2px_8px_rgba(2,9,34,0.72)]',
    inactiveLink: 'text-[#dce6ff] border-transparent hover:text-white hover:border-[#a9c7ff]/85',
    activeButton: 'bg-white/25 text-white border-white/80 backdrop-blur-sm shadow-none',
    idleButton:
      'bg-white/14 text-white border-white/50 backdrop-blur-sm shadow-none hover:bg-white/25 hover:border-white',
    mobileButton: 'border-white/50 text-white bg-white/14 backdrop-blur-sm hover:border-white',
  },
  gallery: {
    topFade: 'from-black/58 via-black/22 to-transparent',
    foregroundShadow: 'drop-shadow-[0_2px_8px_rgba(0,0,0,0.82)]',
    inactiveLink: 'text-neutral-200 border-transparent hover:text-white hover:border-white/75',
    activeButton: 'bg-white/25 text-white border-white/80 backdrop-blur-sm shadow-none',
    idleButton:
      'bg-white/14 text-white border-white/50 backdrop-blur-sm shadow-none hover:bg-white/24 hover:border-white',
    mobileButton: 'border-white/50 text-white bg-white/14 backdrop-blur-sm hover:border-white',
  },
  roadmap: {
    topFade: 'from-[#140222]/55 via-[#140222]/20 to-transparent',
    foregroundShadow: 'drop-shadow-[0_2px_8px_rgba(14,2,34,0.75)]',
    inactiveLink: 'text-[#e5d4ff] border-transparent hover:text-white hover:border-[#e5d4ff]/85',
    activeButton: 'bg-white/25 text-white border-white/80 backdrop-blur-sm shadow-none',
    idleButton:
      'bg-white/14 text-white border-white/50 backdrop-blur-sm shadow-none hover:bg-white/26 hover:border-white',
    mobileButton: 'border-white/50 text-white bg-white/14 backdrop-blur-sm hover:border-white',
  },
  donate: {
    topFade: 'from-[#022a16]/58 via-[#022a16]/20 to-transparent',
    foregroundShadow: 'drop-shadow-[0_2px_8px_rgba(2,24,12,0.78)]',
    inactiveLink: 'text-[#d8f7e4] border-transparent hover:text-white hover:border-[#9de8be]/85',
    activeButton: 'bg-white/25 text-white border-white/80 backdrop-blur-sm shadow-none',
    idleButton:
      'bg-white/14 text-white border-white/50 backdrop-blur-sm shadow-none hover:bg-white/25 hover:border-white',
    mobileButton: 'border-white/50 text-white bg-white/14 backdrop-blur-sm hover:border-white',
  },
  contact: {
    topFade: 'from-[#01102a]/52 via-[#01102a]/18 to-transparent',
    foregroundShadow: 'drop-shadow-[0_2px_8px_rgba(1,16,42,0.75)]',
    inactiveLink: 'text-[#dce6ff] border-transparent hover:text-white hover:border-[#a9c7ff]/85',
    activeButton: 'bg-white/26 text-white border-white/85 backdrop-blur-sm shadow-none',
    idleButton:
      'bg-white/14 text-white border-white/50 backdrop-blur-sm shadow-none hover:bg-white/25 hover:border-white',
    mobileButton: 'border-white/50 text-white bg-white/14 backdrop-blur-sm hover:border-white',
  },
  privacy: {
    topFade: 'from-[#020922]/58 via-[#020922]/22 to-transparent',
    foregroundShadow: 'drop-shadow-[0_2px_8px_rgba(2,9,34,0.75)]',
    inactiveLink: 'text-[#dce6ff] border-transparent hover:text-white hover:border-[#a9c7ff]/85',
    activeButton: 'bg-white/26 text-white border-white/85 backdrop-blur-sm shadow-none',
    idleButton:
      'bg-white/14 text-white border-white/50 backdrop-blur-sm shadow-none hover:bg-white/25 hover:border-white',
    mobileButton: 'border-white/50 text-white bg-white/14 backdrop-blur-sm hover:border-white',
  },
};

export function Header({ activeRoute, onNavigate }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    function updateScroll() {
      const scrollTop = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(scrollTop > 40);
      setScrollPct(maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0);
    }

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [activeRoute]);

  function handleNavClick(route: RouteId) {
    setMobileOpen(false);
    onNavigate(route);
  }

  const isSolid = scrolled || mobileOpen;
  const heroTheme = HERO_HEADER_THEMES[activeRoute];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 overflow-hidden transition-all duration-300 ${
        isSolid
          ? 'bg-[#041138]/92 backdrop-blur-md border-b border-[#3868d6]/40 shadow-[0_8px_28px_rgba(2,9,34,0.35)]'
          : `bg-gradient-to-b ${heroTheme.topFade} border-b border-transparent`
      }`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-[url('/assets/aistudio/Untitled_Design_-_1_e7ba4fc4.png')] bg-cover bg-center mix-blend-screen transition-opacity duration-300 ${
          isSolid ? 'opacity-25' : 'opacity-0'
        }`}
      />

      <div className="relative z-[1] max-w-[1140px] mx-auto px-4 sm:px-5 py-3 flex items-center justify-between gap-3 lg:gap-4">
        <a
          href={getRoutePath('home')}
          onClick={(e) => handleSpaClick(e, 'home', handleNavClick)}
          className={`inline-flex items-center gap-2.5 sm:gap-3 no-underline rounded-lg py-0.5 transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0 ${
            isSolid ? '' : heroTheme.foregroundShadow
          }`}
          aria-label="Project WoRB Home"
        >
          <WorbLogo
            className="w-9 h-12 block shrink-0 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
            label="WoRB"
          />
          <span className="font-display text-xl sm:text-2xl lg:text-[1.6rem] text-white tracking-wide whitespace-nowrap shrink-0">
            Project WoRB
          </span>
        </a>

        <nav aria-label="Main" className="hidden md:flex items-center gap-3 lg:gap-5">
          {NAV_ITEMS.map((item) => {
            const isCurrent = activeRoute === item.id;
            return (
              <a
                key={item.id}
                href={getRoutePath(item.id)}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={(e) => handleSpaClick(e, item.id, handleNavClick)}
                className={`font-display text-[1.02rem] lg:text-xl py-1 border-b-2 transition-colors duration-200 whitespace-nowrap shrink-0 no-underline ${
                  isSolid ? '' : heroTheme.foregroundShadow
                } ${
                  isCurrent
                    ? 'text-white border-white'
                    : isSolid
                      ? 'text-[#dce6ff] border-transparent hover:text-white hover:border-[#a9c7ff]/80'
                      : heroTheme.inactiveLink
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={getRoutePath('contact')}
            aria-current={activeRoute === 'contact' ? 'page' : undefined}
            onClick={(e) => handleSpaClick(e, 'contact', handleNavClick)}
            className={`inline-block font-display text-base lg:text-lg px-3.5 lg:px-4 py-1.5 rounded-[10px] border-2 transition-all duration-200 whitespace-nowrap shrink-0 no-underline ${
              isSolid
                ? activeRoute === 'contact'
                  ? 'border-white bg-[#a9c7ff] text-[#06184c] translate-x-[1px] translate-y-[1px] shadow-[2px_2px_0_#020922]'
                  : 'border-white bg-white text-[#06184c] shadow-[3px_3px_0_#020922] hover:bg-[#dce6ff] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#020922]'
                : activeRoute === 'contact'
                  ? heroTheme.activeButton
                  : heroTheme.idleButton
            }`}
          >
            Contact
          </a>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`md:hidden inline-flex items-center justify-center w-10 h-10 rounded-[10px] border-2 transition-colors duration-200 cursor-pointer ${
              isSolid
                ? 'border-white/60 text-white bg-[#06184c]/70 hover:border-white'
                : heroTheme.mobileButton
            }`}
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="20" y2="17" />
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden relative z-[1] border-t border-[#3868d6]/40 bg-[#041138]/95 px-5 py-4"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => {
              const isCurrent = activeRoute === item.id;
              return (
                <a
                  key={item.id}
                  href={getRoutePath(item.id)}
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={(e) => handleSpaClick(e, item.id, handleNavClick)}
                  className={`font-display text-xl py-1 no-underline ${
                    isCurrent ? 'text-white' : 'text-[#dce6ff] hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <div className="pt-2">
              <a
                href={getRoutePath('contact')}
                aria-current={activeRoute === 'contact' ? 'page' : undefined}
                onClick={(e) => handleSpaClick(e, 'contact', handleNavClick)}
                className={`inline-block font-display text-lg px-4 py-1.5 rounded-[10px] border-2 no-underline ${
                  activeRoute === 'contact'
                    ? 'border-white bg-[#a9c7ff] text-[#06184c]'
                    : 'border-white bg-white text-[#06184c]'
                }`}
              >
                Contact
              </a>
            </div>
          </nav>
        </div>
      )}

      <progress
        aria-hidden="true"
        value={scrollPct}
        max={100}
        className={`block h-[2px] w-full appearance-none bg-[#3868d6]/25 transition-opacity duration-300 [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:bg-gradient-to-r [&::-webkit-progress-value]:from-[#3868d6] [&::-webkit-progress-value]:via-[#a9c7ff] [&::-webkit-progress-value]:to-white [&::-moz-progress-bar]:bg-gradient-to-r [&::-moz-progress-bar]:from-[#3868d6] [&::-moz-progress-bar]:to-white ${
          isSolid ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />
    </header>
  );
}
