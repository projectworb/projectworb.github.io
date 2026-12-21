import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { Reveal } from './Reveal';
import {
  DEVIANTART_URL,
  DISCORD_INVITE_URL,
  INSTAGRAM_URL,
  PATREON_URL,
  YOUTUBE_URL,
} from '../data/worbData';

interface JoinCommunitySectionProps {
  placement?: 'top' | 'bottom';
}

export function JoinCommunitySection({ placement = 'bottom' }: JoinCommunitySectionProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: placement === 'top' ? ['start start', 'end start'] : ['start end', 'end start'],
  });
  const bgY = useTransform(
    scrollYProgress,
    [0, 1],
    placement === 'top' ? [0, 72] : [-38, 38]
  );
  const revealMode = placement === 'top' ? 'mount' : 'inView';

  return (
    <div
      ref={sectionRef}
      className={`relative w-full overflow-hidden bg-[#011839] ${
        placement === 'top'
          ? 'border-b-2 border-white'
          : 'border-t-2 border-white'
      }`}
    >
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { y: bgY }}
        className="pointer-events-none absolute -inset-y-14 inset-x-0 bg-[url('/assets/aistudio/unnamed_00f5a853.png')] bg-cover bg-[20%_22%] md:bg-[50%_22%]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(1,16,42,0.52)_0%,rgba(1,16,42,0.82)_100%)] md:bg-[linear-gradient(to_right,rgba(1,16,42,0.08)_0%,rgba(1,16,42,0.18)_45%,rgba(1,16,42,0.86)_74%,rgba(1,16,42,0.95)_100%)]"
      />
      <div
        className={`relative z-[1] w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20 min-h-[clamp(460px,54vw,680px)] flex items-center justify-end ${
          placement === 'top' ? 'pt-32 pb-20 sm:pt-36 sm:pb-28' : 'py-24 sm:py-32'
        }`}
      >
        <div className="w-full md:w-[46%] lg:w-[42%] max-w-[540px] text-left md:text-right">
          <Reveal direction="right" distance={28} delay={0.1} mode={revealMode}>
            <span className="inline-block text-xs sm:text-sm uppercase tracking-[0.22em] text-[#a9c7ff] mb-3">
              Official Hub
            </span>
            <h2 className="font-display text-[clamp(2.85rem,6vw,4.9rem)] leading-[1.01] tracking-[0.015em] text-white mt-0 mb-5 drop-shadow-[0_6px_22px_rgba(2,9,34,0.8)]">
              JOIN THE COMMUNITY
            </h2>
          </Reveal>
          <Reveal direction="right" distance={26} delay={0.18} mode={revealMode}>
            <p className="text-[1.0625rem] sm:text-[1.18rem] leading-[1.7] text-[#dce6ff] max-w-[48ch] md:ml-auto mb-9 drop-shadow-[0_2px_10px_rgba(2,9,34,0.85)]">
              Jump into the official WoRB Discord hub to connect directly with The Master Himself,
              catch early webcomic and animation drops, discuss lore, and help shape the growing
              Cartoon Universe.
            </p>
          </Reveal>
          <Reveal direction="up" distance={18} delay={0.26} mode={revealMode}>
            <div className="flex flex-wrap items-center md:justify-end gap-3.5">
              <a
                href={DISCORD_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 font-display text-[1.25rem] bg-white text-[#06184c] border-[3px] border-white rounded-[12px] shadow-[5px_5px_0_#020922] px-7 py-3 no-underline whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#dce6ff] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0_#020922]"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-6 h-6 shrink-0 text-[#5865F2]"
                >
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
                </svg>
                <span>Join the Discord Server</span>
              </a>
              <a
                href={PATREON_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center font-display text-[1.15rem] bg-[#011839]/70 text-white border-[3px] border-white/85 rounded-[12px] px-6 py-3 no-underline whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-white/15 hover:border-white"
              >
                Support on Patreon &rarr;
              </a>
            </div>
            <div className="mt-4 flex flex-wrap items-center md:justify-end gap-x-4 gap-y-2 text-sm sm:text-[0.95rem]">
              <span className="text-[#a9c7ff]/90 font-display tracking-[0.04em] whitespace-nowrap">
                Follow WoRB:
              </span>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram (@project.worb)"
                title="Instagram (@project.worb)"
                className="inline-flex items-center gap-1.5 font-display text-white hover:text-[#dce6ff] underline underline-offset-4 decoration-[#3868d6] whitespace-nowrap shrink-0"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4 shrink-0"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
                Instagram
              </a>
              <a
                href={DEVIANTART_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="DeviantArt Gallery"
                title="DeviantArt Gallery"
                className="inline-flex items-center gap-1.5 font-display text-white hover:text-[#dce6ff] underline underline-offset-4 decoration-[#3868d6] whitespace-nowrap shrink-0"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-4 h-4 shrink-0"
                >
                  <path d="M19.207 4.794l.23-.43V0H15.07l-.436.44-2.058 3.925-.646.436H4.58v5.993h4.04l.36.436-4.175 7.98-.24.43V24H8.93l.436-.44 2.07-3.925.644-.436h7.35v-5.993h-4.05l-.36-.438 4.187-7.974z" />
                </svg>
                DeviantArt
              </a>
              <a
                href={YOUTUBE_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube (@ProjectWoRB)"
                title="YouTube (@ProjectWoRB)"
                className="inline-flex items-center gap-1.5 font-display text-white hover:text-[#dce6ff] underline underline-offset-4 decoration-[#3868d6] whitespace-nowrap shrink-0"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-4 h-4 shrink-0"
                >
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
                </svg>
                YouTube
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
