import { useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { WorbLogo } from './WorbLogo';
import { getModalCardMotion } from './CardMotion';

interface ReaderDiscretionModalProps {
  episodeLabel: string;
  episodeTitle: string;
  warningText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const MODAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function ReaderDiscretionModal({
  episodeLabel,
  episodeTitle,
  warningText,
  onConfirm,
  onCancel,
}: ReaderDiscretionModalProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onCancel();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onCancel]);

  return (
    <motion.div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="discretion-warning-heading"
      aria-describedby="discretion-warning-body"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: MODAL_EASE }}
      className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm p-3 sm:p-6 flex items-center justify-center overflow-y-auto [perspective:1400px]"
      onClick={onCancel}
    >
      <motion.div
        {...getModalCardMotion(prefersReducedMotion)}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[660px] bg-black text-white border-[3px] border-white/90 rounded-[18px] shadow-[10px_10px_0_#dc2626] overflow-hidden my-auto will-change-transform [transform-style:preserve-3d]"
      >
        {/* Repeating diagonal WoRB globe pattern matching the official black warning page */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.14]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="worb-warning-grid"
              width="120"
              height="120"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-24)"
            >
              <g transform="translate(36, 22)" stroke="#ffffff" strokeWidth="1.5" fill="none">
                <circle cx="24" cy="24" r="20" />
                <ellipse cx="24" cy="24" rx="10" ry="20" />
                <line x1="4" y1="24" x2="44" y2="24" />
                <path d="M7.5 14 H40.5" />
                <path d="M7.5 34 H40.5" />
              </g>
              <text
                x="60"
                y="84"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="11"
                fontWeight="600"
                letterSpacing="0.06em"
                fontFamily="system-ui, sans-serif"
              >
                WoRB
              </text>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#worb-warning-grid)" />
        </svg>

        {/* Subtle radial dark vignette so center text pops crisply */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.62)_0%,rgba(0,0,0,0.28)_68%,rgba(0,0,0,0.72)_100%)]"
        />

        <div className="relative z-[1] px-6 sm:px-10 py-8 sm:py-11 text-center flex flex-col items-center">
          <div className="text-xs sm:text-sm tracking-[0.06em] uppercase text-white/75 font-bold mb-3">
            {episodeLabel} · {episodeTitle}
          </div>

          <h2
            id="discretion-warning-heading"
            className="font-display text-[clamp(3rem,9vw,5rem)] leading-none tracking-[0.04em] text-[#ff1e1e] mt-0 mb-5 drop-shadow-[0_4px_18px_rgba(255,30,30,0.35)]"
          >
            WARNING
          </h2>

          <div
            id="discretion-warning-body"
            className="space-y-4 text-[1.08rem] sm:text-[1.28rem] leading-[1.55] text-white max-w-[34ch] font-medium mb-6"
          >
            <p className="m-0">
              The following content contains themes and imagery which may not be suitable for all
              readers.
            </p>
            <p className="m-0">
              {warningText
                ? warningText
                : 'This may include strong language, graphic violence, and mature themes.'}
            </p>
          </div>

          <p className="font-display text-[1.25rem] sm:text-[1.55rem] tracking-[0.04em] uppercase text-white mt-0 mb-6">
            Reader&rsquo;s Discretion Advised
          </p>

          <WorbLogo
            className="w-11 h-14 sm:w-12 sm:h-16 mb-7 opacity-95"
            label="WoRB"
          />

          <div className="flex flex-wrap items-center justify-center gap-3.5 w-full">
            <button
              type="button"
              onClick={onCancel}
              className="font-display text-base sm:text-lg bg-black/80 text-white border-2 border-white rounded-[10px] px-5 py-2.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors hover:bg-white hover:text-black"
            >
              Go Back
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="font-display text-base sm:text-lg bg-[#dc2626] text-white border-2 border-white rounded-[10px] shadow-[3px_3px_0_#ffffff] px-6 py-2.5 cursor-pointer whitespace-nowrap shrink-0 transition-all hover:bg-[#ef4444] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#ffffff]"
            >
              I Understand — Read Episode
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
