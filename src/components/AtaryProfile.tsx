import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { RouteId } from '../data/worbData';
import { getModalCardMotion } from './CardMotion';

const MODAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const ATARY_PROFILE_SHEET_IMAGE =
  '/assets/aistudio/Full_name_Atariana_Niatzon_Common_Name_Atary_Niatzon__frequency_95___Date_of_Birth_29062008_Pronouns_SheHer_Nationality_Roahnland_Heritage_Swiss_AmericanAshkenazi_5d934d6c.png';

const ATARY_PROFILE_FIELDS: { label: string; value: string }[] = [
  { label: 'Full Name', value: 'Atariana Niatzon' },
  { label: 'Common Name', value: 'Atary Niatzon (frequency: 95%)' },
  { label: 'Date of Birth', value: '29/06/2008' },
  { label: 'Pronouns', value: 'She/Her' },
  { label: 'Nationality', value: 'Roahnland' },
  { label: 'Heritage', value: 'Swiss American / Ashkenazi' },
  { label: 'Languages', value: 'English, Dreamish, French, German' },
  { label: 'Occupation(s)', value: 'Synworld Incorporations CEO (former)' },
  { label: 'Places of Residence', value: 'Rotopia, Roahnland' },
];

interface AtaryProfileContextValue {
  openAtaryProfile: () => void;
  closeAtaryProfile: () => void;
  isAtaryProfileOpen: boolean;
}

const AtaryProfileContext = createContext<AtaryProfileContextValue | null>(null);

export function useAtaryProfile() {
  const ctx = useContext(AtaryProfileContext);
  if (!ctx) {
    throw new Error('useAtaryProfile must be used inside AtaryProfileProvider');
  }
  return ctx;
}

interface AtaryProfileProviderProps {
  children: ReactNode;
  onNavigate?: (route: RouteId) => void;
}

export function AtaryProfileProvider({ children, onNavigate }: AtaryProfileProviderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setIsOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [isOpen]);

  function openAtaryProfile() {
    setIsOpen(true);
  }

  function closeAtaryProfile() {
    setIsOpen(false);
  }

  function handleNavigateProjects() {
    setIsOpen(false);
    onNavigate?.('projects');
  }

  return (
    <AtaryProfileContext.Provider
      value={{
        openAtaryProfile,
        closeAtaryProfile,
        isAtaryProfileOpen: isOpen,
      }}
    >
      {children}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="atary-profile-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: MODAL_EASE }}
            className="fixed inset-0 z-[60] bg-[#020922]/85 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center overflow-y-auto [perspective:1400px]"
            onClick={closeAtaryProfile}
          >
            <motion.div
              {...getModalCardMotion(prefersReducedMotion)}
              className="w-full max-w-[920px] bg-white text-[#06184c] border-[3px] border-[#06184c] rounded-[22px] shadow-[10px_10px_0_#002e8b] overflow-hidden my-auto will-change-transform [transform-style:preserve-3d]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Official Character Profiles Header */}
              <div className="bg-[#0044b5] text-white px-5 sm:px-7 py-4 border-b-2 border-[#06184c] flex items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] sm:text-xs uppercase tracking-[0.16em] text-[#ffd426] font-bold mb-0.5">
                    WoRB Character Profiles · File 01
                  </div>
                  <h2
                    id="atary-profile-title"
                    className="font-display text-2xl sm:text-[2.1rem] leading-tight text-white m-0"
                  >
                    Atariana (Atary) Niatzon
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeAtaryProfile}
                  aria-label="Close Atary Niatzon character profile"
                  className="font-display text-base bg-white text-[#06184c] border-2 border-[#06184c] rounded-[10px] shadow-[3px_3px_0_#06184c] px-4 py-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#dce6ff] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#06184c]"
                >
                  Close
                </button>
              </div>

              {/* Official Character Sheet Preview */}
              <div className="bg-[#0044b5] border-b-2 border-[#06184c]">
                <img
                  src={ATARY_PROFILE_SHEET_IMAGE}
                  alt="Official WoRB Character Profile sheet for Atariana (Atary) Niatzon"
                  width={3000}
                  height={1600}
                  referrerPolicy="no-referrer"
                  className="block w-full h-auto max-h-[42vh] object-contain mx-auto"
                />
              </div>

              {/* Dossier Details & Story Summary */}
              <div className="p-5 sm:p-7 space-y-5">
                <p className="text-[0.98rem] sm:text-[1.03rem] leading-[1.65] text-[#1e356d] m-0">
                  The central protagonist of <strong className="text-[#06184c]">The Product</strong>{' '}
                  and a flagship figure across the{' '}
                  <strong className="text-[#06184c]">WoRB Cartoon Universe</strong>. A resident of
                  Rotopia, Roahnland and former 14-year-old CEO of Synworld Incorporations, Atary
                  stands at the storm center of an international scandal sparked by a hijacked
                  experimental AI chatbot.
                </p>

                <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 m-0">
                  {ATARY_PROFILE_FIELDS.map((field) => (
                    <div
                      key={field.label}
                      className="bg-[#f5f8ff] border-2 border-[#3868d6]/45 rounded-[12px] px-3.5 py-2.5"
                    >
                      <dt className="text-[11px] uppercase tracking-[0.08em] text-[#0a3ea8] font-bold mb-0.5">
                        {field.label}
                      </dt>
                      <dd className="text-[0.95rem] font-semibold text-[#06184c] m-0">
                        {field.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="pt-2 border-t border-[#3868d6]/25 flex flex-wrap items-center justify-between gap-3">
                  {onNavigate ? (
                    <button
                      type="button"
                      onClick={handleNavigateProjects}
                      className="font-display text-lg bg-[#002e8b] text-white border-2 border-[#06184c] rounded-[10px] shadow-[3px_3px_0_#06184c] px-5 py-2 cursor-pointer whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#0a3ea8] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#06184c]"
                    >
                      Explore The Product Webcomic →
                    </button>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={closeAtaryProfile}
                    className="font-display text-base bg-white text-[#06184c] border-2 border-[#002e8b] rounded-[10px] px-4 py-1.5 cursor-pointer whitespace-nowrap shrink-0 hover:bg-[#eef3ff] transition-colors"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AtaryProfileContext.Provider>
  );
}

interface AtaryInfoDotProps {
  /** Horizontal coordinate in percentage (0–100) relative to the artwork box */
  x: number;
  /** Vertical coordinate in percentage (0–100) relative to the artwork box */
  y: number;
  size?: 'sm' | 'md';
  className?: string;
}

export function AtaryInfoDot({ x, y, size = 'md', className = '' }: AtaryInfoDotProps) {
  const { openAtaryProfile } = useAtaryProfile();
  const prefersReducedMotion = useReducedMotion();

  const tooltipAlignClass =
    x > 66 ? 'right-full mr-2' : 'left-full ml-2';

  const sizeClass =
    size === 'sm' ? 'w-6 h-6 text-xs' : 'w-7 h-7 sm:w-8 sm:h-8 text-sm';

  return (
    <div
      style={{ left: `${x}%`, top: `${y}%` }}
      className={`absolute -translate-x-1/2 -translate-y-1/2 z-[4] pointer-events-auto ${className}`}
    >
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          openAtaryProfile();
        }}
        aria-label="Atary Niatzon — open character profile"
        className={`group relative flex items-center justify-center rounded-full bg-[#002e8b] text-[#ffd426] border-2 border-white shadow-[0_3px_10px_rgba(2,9,34,0.68),0_0_0_2px_#06184c] cursor-pointer transition-transform duration-150 hover:scale-115 focus-visible:scale-115 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd426] ${sizeClass}`}
      >
        {!prefersReducedMotion && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1 rounded-full bg-[#ffd426]/45 animate-ping"
          />
        )}
        <span
          aria-hidden="true"
          className="relative font-display font-bold leading-none select-none"
        >
          i
        </span>
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${tooltipAlignClass} opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 whitespace-nowrap rounded-lg bg-[#06184c]/95 text-white border border-[#ffd426]/80 px-2.5 py-1 text-xs font-display tracking-wide shadow-[0_4px_12px_rgba(2,9,34,0.6)]`}
        >
          Atary Niatzon · Info
        </span>
      </button>
    </div>
  );
}

interface AtaryCoverInfoDotProps {
  /** Target point inside the natural image in percentage (0–100) */
  x: number;
  y: number;
  naturalWidth: number;
  naturalHeight: number;
  /** CSS object-position normalized (0–1), e.g. object-[50%_76%] => 0.5, 0.76 */
  objectPositionX?: number;
  objectPositionY?: number;
  size?: 'sm' | 'md';
}

export function AtaryCoverInfoDot({
  x,
  y,
  naturalWidth,
  naturalHeight,
  objectPositionX = 0.5,
  objectPositionY = 0.5,
  size = 'md',
}: AtaryCoverInfoDotProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ left: number; top: number; visible: boolean }>({
    left: x,
    top: y,
    visible: false,
  });

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    function compute() {
      if (!el) return;
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      if (cw === 0 || ch === 0) return;

      const scale = Math.max(cw / naturalWidth, ch / naturalHeight);
      const rw = naturalWidth * scale;
      const rh = naturalHeight * scale;
      const ox = (cw - rw) * objectPositionX;
      const oy = (ch - rh) * objectPositionY;

      const px = ox + (x / 100) * rw;
      const py = oy + (y / 100) * rh;
      const inside = px >= 16 && px <= cw - 16 && py >= 16 && py <= ch - 16;

      setCoords({
        left: (px / cw) * 100,
        top: (py / ch) * 100,
        visible: inside,
      });
    }

    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    return () => ro.disconnect();
  }, [x, y, naturalWidth, naturalHeight, objectPositionX, objectPositionY]);

  return (
    <div ref={containerRef} className="pointer-events-none absolute inset-0 z-[3]">
      {coords.visible && <AtaryInfoDot x={coords.left} y={coords.top} size={size} />}
    </div>
  );
}

