import { ReactNode } from 'react';
import {
  DEVIANTART_URL,
  DISCORD_INVITE_URL,
  INSTAGRAM_URL,
  PATREON_URL,
} from '../data/worbData';

interface SocialLinkItem {
  id: string;
  label: string;
  handle: string;
  href: string;
  hoverBgClass: string;
  icon: ReactNode;
}

const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@project.worb',
    href: INSTAGRAM_URL,
    hoverBgClass: 'hover:bg-[#E1306C] focus-visible:bg-[#E1306C]',
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-5 h-5"
      >
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
  {
    id: 'discord',
    label: 'Discord',
    handle: 'Official Hub',
    href: DISCORD_INVITE_URL,
    hoverBgClass: 'hover:bg-[#5865F2] focus-visible:bg-[#5865F2]',
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
      </svg>
    ),
  },
  {
    id: 'patreon',
    label: 'Patreon',
    handle: 'projectworb',
    href: PATREON_URL,
    hoverBgClass: 'hover:bg-[#FF424D] focus-visible:bg-[#FF424D]',
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path d="M15.386 2.005c-3.68 0-6.675 2.99-6.675 6.665 0 3.664 2.995 6.645 6.675 6.645 3.668 0 6.652-2.981 6.652-6.645 0-3.675-2.984-6.665-6.652-6.665ZM2 2.005v19.99h3.485V2.005H2Z" />
      </svg>
    ),
  },
  {
    id: 'deviantart',
    label: 'DeviantArt',
    handle: 'Art Gallery',
    href: DEVIANTART_URL,
    hoverBgClass: 'hover:bg-[#05CC47] hover:text-[#020922] focus-visible:bg-[#05CC47] focus-visible:text-[#020922]',
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path d="M19.207 4.794l.23-.43V0H15.07l-.436.44-2.058 3.925-.646.436H4.58v5.993h4.04l.36.436-4.175 7.98-.24.43V24H8.93l.436-.44 2.07-3.925.644-.436h7.35v-5.993h-4.05l-.36-.438 4.187-7.974z" />
      </svg>
    ),
  },
];

export function SocialSideRail() {
  return (
    <>
      {/* Desktop & Tablet Floating Side Rail */}
      <nav
        aria-label="Official Project WoRB social media links"
        className="hidden md:flex fixed right-3.5 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-1.5 bg-[#041138]/92 backdrop-blur-md border-2 border-white rounded-[16px] shadow-[5px_5px_0_#020922] p-1.5"
      >
        {SOCIAL_LINKS.map((item) => (
          <a
            key={item.id}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${item.label} (${item.handle})`}
            className={`group relative flex items-center justify-center w-10 h-10 rounded-[10px] text-white bg-white/10 border border-white/20 transition-all duration-150 hover:scale-105 hover:border-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd426] ${item.hoverBgClass}`}
          >
            {item.icon}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-full mr-3 top-1/2 -translate-y-1/2 opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-150 whitespace-nowrap rounded-[10px] bg-[#041138] text-white border-2 border-white shadow-[3px_3px_0_#020922] px-3 py-1 text-xs font-display tracking-wide"
            >
              {item.label}{' '}
              <span className="text-[#a9c7ff] font-sans font-semibold">· {item.handle}</span>
            </span>
          </a>
        ))}
      </nav>

      {/* Mobile Compact Floating Bottom Dock */}
      <nav
        aria-label="Official Project WoRB social media links"
        className="flex md:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-30 items-center gap-1.5 bg-[#041138]/92 backdrop-blur-md border-2 border-white rounded-[14px] shadow-[4px_4px_0_#020922] px-2 py-1.5"
      >
        {SOCIAL_LINKS.map((item) => (
          <a
            key={item.id}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${item.label} (${item.handle})`}
            title={`${item.label} — ${item.handle}`}
            className={`flex items-center justify-center w-9 h-9 rounded-[9px] text-white bg-white/10 border border-white/20 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd426] ${item.hoverBgClass}`}
          >
            {item.icon}
          </a>
        ))}
      </nav>
    </>
  );
}
