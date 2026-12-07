import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  getCharacterById,
  RouteId,
  VALID_CHARACTER_IDS,
  WORB_LORE_ABRIDGED_URL,
  WorbCharacterId,
} from '../data/worbData';
import { getModalCardMotion } from './CardMotion';

const MODAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const ATARY_PROFILE_SHEET_IMAGE =
  '/assets/aistudio/Full_name_Atariana_Niatzon_Common_Name_Atary_Niatzon__frequency_95___Date_of_Birth_29062008_Pronouns_SheHer_Nationality_Roahnland_Heritage_Swiss_AmericanAshkenazi_5d934d6c.png';

interface WorbPortalContextValue {
  openAtaryProfile: () => void;
  closeAtaryProfile: () => void;
  isAtaryProfileOpen: boolean;
  openCharacterProfile: (characterId: WorbCharacterId) => void;
  closeCharacterProfile: () => void;
  activeCharacterId: WorbCharacterId | null;
  openLoreCard: () => void;
  closeLoreCard: () => void;
  isLoreCardOpen: boolean;
}

const AtaryProfileContext = createContext<WorbPortalContextValue | null>(null);

export function useAtaryProfile() {
  const ctx = useContext(AtaryProfileContext);
  if (!ctx) {
    throw new Error('useAtaryProfile must be used inside AtaryProfileProvider');
  }
  return ctx;
}

export const useWorbPortals = useAtaryProfile;

function syncUrlPortalParams(nextLore: boolean, nextCharacter: WorbCharacterId | null) {
  if (typeof window === 'undefined' || window.location.protocol === 'file:') return;
  try {
    const url = new URL(window.location.href);
    if (nextLore) {
      url.searchParams.set('lore', 'abridged');
    } else {
      url.searchParams.delete('lore');
    }
    if (nextCharacter) {
      url.searchParams.set('character', nextCharacter);
    } else {
      url.searchParams.delete('character');
    }
    const nextHref = `${url.pathname}${url.search}${url.hash}`;
    const currentHref = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextHref !== currentHref) {
      window.history.replaceState(null, '', nextHref);
    }
  } catch {
    // Ignore restricted history environments
  }
}

function readInitialPortalFromLocation(): {
  loreOpen: boolean;
  characterId: WorbCharacterId | null;
} {
  if (typeof window === 'undefined') {
    return { loreOpen: false, characterId: null };
  }
  const params = new URLSearchParams(window.location.search);
  const loreParam = params.get('lore')?.toLowerCase();
  const hashRaw = window.location.hash.replace('#', '').toLowerCase();
  const loreOpen = loreParam === 'abridged' || hashRaw === 'lore' || hashRaw === 'worb-abridged';

  const charParam = params.get('character')?.toLowerCase() as WorbCharacterId | undefined;
  const characterId =
    !loreOpen && charParam && VALID_CHARACTER_IDS.includes(charParam) ? charParam : null;

  return { loreOpen, characterId };
}

interface AtaryProfileProviderProps {
  children: ReactNode;
  onNavigate?: (route: RouteId) => void;
}

export function AtaryProfileProvider({
  children,
  onNavigate,
}: AtaryProfileProviderProps) {
  const initialPortal = readInitialPortalFromLocation();
  const [activeCharacterId, setActiveCharacterId] = useState<WorbCharacterId | null>(
    initialPortal.characterId
  );
  const [isLoreCardOpen, setIsLoreCardOpen] = useState<boolean>(initialPortal.loreOpen);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    function handlePopState() {
      const next = readInitialPortalFromLocation();
      setIsLoreCardOpen(next.loreOpen);
      setActiveCharacterId(next.characterId);
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (!activeCharacterId && !isLoreCardOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setActiveCharacterId(null);
        setIsLoreCardOpen(false);
        syncUrlPortalParams(false, null);
      }
    }
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [activeCharacterId, isLoreCardOpen]);

  const openCharacterProfile = useCallback((characterId: WorbCharacterId) => {
    setIsLoreCardOpen(false);
    setActiveCharacterId(characterId);
    syncUrlPortalParams(false, characterId);
  }, []);

  const closeCharacterProfile = useCallback(() => {
    setActiveCharacterId(null);
    syncUrlPortalParams(false, null);
  }, []);

  const openAtaryProfile = useCallback(() => {
    openCharacterProfile('atary-niatzon');
  }, [openCharacterProfile]);

  const closeAtaryProfile = useCallback(() => {
    closeCharacterProfile();
  }, [closeCharacterProfile]);

  const openLoreCard = useCallback(() => {
    setActiveCharacterId(null);
    setIsLoreCardOpen(true);
    syncUrlPortalParams(true, null);
  }, []);

  const closeLoreCard = useCallback(() => {
    setIsLoreCardOpen(false);
    syncUrlPortalParams(false, null);
  }, []);

  const handleNavigateProjects = useCallback(() => {
    setActiveCharacterId(null);
    setIsLoreCardOpen(false);
    syncUrlPortalParams(false, null);
    onNavigate?.('projects');
  }, [onNavigate]);

  const activeCharacter = getCharacterById(activeCharacterId);

  return (
    <AtaryProfileContext.Provider
      value={{
        openAtaryProfile,
        closeAtaryProfile,
        isAtaryProfileOpen: activeCharacterId === 'atary-niatzon',
        openCharacterProfile,
        closeCharacterProfile,
        activeCharacterId,
        openLoreCard,
        closeLoreCard,
        isLoreCardOpen,
      }}
    >
      {children}

      {/* Global WoRB Character Profile Modal (All 6 Characters) */}
      <AnimatePresence>
        {activeCharacter && (
          <motion.div
            key="worb-character-profile-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="character-profile-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: MODAL_EASE }}
            className="fixed inset-0 z-[60] bg-[#020922]/85 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center overflow-y-auto [perspective:1400px]"
            onClick={closeCharacterProfile}
          >
            <motion.div
              key={activeCharacter.id}
              {...getModalCardMotion(prefersReducedMotion)}
              className="w-full max-w-[920px] bg-white text-[#06184c] border-[3px] border-[#06184c] rounded-[22px] shadow-[10px_10px_0_#002e8b] overflow-hidden my-auto will-change-transform [transform-style:preserve-3d]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Official Character Profiles Header */}
              <div className="bg-[#0044b5] text-white px-5 sm:px-7 py-4 border-b-2 border-[#06184c] flex items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] sm:text-xs uppercase tracking-[0.16em] text-[#ffd426] font-bold mb-0.5">
                    WoRB Character Profiles · {activeCharacter.fileCode}
                  </div>
                  <h2
                    id="character-profile-title"
                    className="font-display text-2xl sm:text-[2.1rem] leading-tight text-white m-0"
                  >
                    {activeCharacter.fullName}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeCharacterProfile}
                  aria-label={`Close ${activeCharacter.name} character profile`}
                  className="font-display text-base bg-white text-[#06184c] border-2 border-[#06184c] rounded-[10px] shadow-[3px_3px_0_#06184c] px-4 py-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#dce6ff] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#06184c]"
                >
                  Close
                </button>
              </div>

              {/* Official Character Sheet / Artwork Preview */}
              <div
                className={`${
                  activeCharacter.id === 'atary-niatzon' ? 'bg-[#0044b5]' : 'bg-[#041138]'
                } border-b-2 border-[#06184c]`}
              >
                <img
                  src={activeCharacter.image}
                  alt={activeCharacter.imageAlt}
                  width={activeCharacter.imageWidth}
                  height={activeCharacter.imageHeight}
                  referrerPolicy="no-referrer"
                  className="block w-full h-auto max-h-[40vh] object-contain mx-auto"
                />
              </div>

              {/* Dossier Details & Story Summary */}
              <div className="p-5 sm:p-7 space-y-5">
                <p className="text-[0.98rem] sm:text-[1.03rem] leading-[1.65] text-[#1e356d] m-0">
                  {activeCharacter.bio}
                </p>

                <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 m-0">
                  {activeCharacter.fields.map((field) => (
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

                <div className="pt-3 border-t border-[#3868d6]/25 flex flex-wrap items-center justify-between gap-3">
                  {onNavigate && activeCharacter.primaryRoute === 'projects' ? (
                    <button
                      type="button"
                      onClick={handleNavigateProjects}
                      className="font-display text-base sm:text-lg bg-[#002e8b] text-white border-2 border-[#06184c] rounded-[10px] shadow-[3px_3px_0_#06184c] px-5 py-2 cursor-pointer whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#0a3ea8] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#06184c]"
                    >
                      {activeCharacter.primaryRouteLabel}
                    </button>
                  ) : (
                    <span />
                  )}

                  <button
                    type="button"
                    onClick={closeCharacterProfile}
                    className="font-display text-base bg-[#eef3ff] text-[#06184c] border-2 border-[#3868d6] rounded-[10px] px-4 py-1.5 cursor-pointer whitespace-nowrap shrink-0 hover:bg-white transition-colors"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global WoRB Abridged — Universe Lore Card Modal */}
      <AnimatePresence>
        {isLoreCardOpen && (
          <motion.div
            key="worb-lore-card-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lore-card-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            onClick={closeLoreCard}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-[#060318]/85 backdrop-blur-md p-4 sm:p-6 overflow-y-auto [perspective:1400px]"
          >
            <motion.div
              {...getModalCardMotion(prefersReducedMotion)}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[700px] rounded-[24px] p-[3px] overflow-hidden shadow-[0_26px_80px_rgba(6,3,24,0.88),0_0_40px_rgba(168,85,247,0.42)] my-auto will-change-transform [transform-style:preserve-3d]"
            >
              {/* Subtle Prismatic Edge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-[120%] worb-magic-spin bg-[conic-gradient(from_0deg,#38bdf8,#6366f1,#c084fc,#fde68a,#818cf8,#38bdf8)]"
              />

              <div className="relative z-10 rounded-[21px] overflow-hidden bg-[linear-gradient(145deg,#0d1b6b_0%,#241272_52%,#46116e_100%)] text-white p-6 sm:p-8">
                {/* Ensemble Cast Atmospheric Backdrop */}
                <img
                  src="/assets/aistudio/Untitled_-_5_April_2026_23.56.41_19242d2a.png"
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="pointer-events-none absolute right-0 bottom-0 h-full w-[52%] object-cover object-[50%_20%] opacity-22 mix-blend-screen [mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.8)_65%,black_100%)]"
                />

                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/15">
                    <div className="flex items-center gap-4">
                      <img
                        src="/assets/aistudio/Indigo_pass_ca514c3d.png"
                        alt="WoRB Lore Archive emblem"
                        width={2048}
                        height={2048}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-[14px] object-cover border-2 border-[#c4b5fd]/85 shadow-[0_8px_22px_rgba(8,4,34,0.65)] shrink-0"
                      />
                      <div>
                        <p className="font-display text-xs sm:text-sm uppercase tracking-[0.14em] text-[#fde68a] m-0 mb-1">
                          Direct Lore Portal · WoRB Universe
                        </p>
                        <h2
                          id="lore-card-title"
                          className="text-[clamp(1.6rem,3.4vw,2.35rem)] leading-[1.06] text-white text-balance m-0"
                        >
                          WoRB Abridged — Universe Lore
                        </h2>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={closeLoreCard}
                      aria-label="Close lore preview card"
                      className="font-display text-sm sm:text-base bg-white/12 hover:bg-white/22 text-white border border-white/30 rounded-[10px] px-3.5 py-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                    >
                      Close
                    </button>
                  </div>

                  <div className="mt-5 space-y-4 text-[1rem] sm:text-[1.06rem] leading-[1.68] text-[#eef2ff]">
                    <p className="m-0">
                      Before the full <strong className="text-white">WoRcyGloBedia Database</strong>{' '}
                      beta launches right here on Project WoRB, you can dive straight into{' '}
                      <strong className="text-[#fde68a]">WoRB Abridged</strong>—an accessible entry
                      archive covering the core timeline, institutions, nations, and key figures of
                      the World of Rohan Baldua Cartoon Universe (WoRB-CU).
                    </p>
                    <p className="m-0">
                      Inside, you will find essential canon notes, cast backgrounds, and lore
                      connections spanning <em className="italic text-white">The Product</em> and
                      the wider WoRB universe, giving newcomers and longtime readers a clear guide to
                      how every story fits together.
                    </p>
                  </div>

                  <div className="mt-7 pt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
                    <a
                      href={WORB_LORE_ABRIDGED_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 font-display text-[1.15rem] sm:text-[1.25rem] bg-[#fde68a] text-[#170b47] border-2 border-[#fde68a] rounded-[12px] shadow-[4px_4px_0_#0b0529] px-6 py-3 no-underline whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-white hover:border-white hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#0b0529]"
                    >
                      Open WoRB Abridged Lore &rarr;
                    </a>

                    <button
                      type="button"
                      onClick={closeLoreCard}
                      className="font-display text-sm sm:text-base text-[#e0e7ff] hover:text-white bg-transparent border-0 px-2 py-1.5 cursor-pointer underline underline-offset-4 whitespace-nowrap"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AtaryProfileContext.Provider>
  );
}

interface CharacterInfoDotProps {
  characterId?: WorbCharacterId;
  /** Horizontal coordinate in percentage (0–100) relative to the artwork box */
  x: number;
  /** Vertical coordinate in percentage (0–100) relative to the artwork box */
  y: number;
  size?: 'sm' | 'md';
  className?: string;
}

export function CharacterInfoDot({
  characterId = 'atary-niatzon',
  x,
  y,
  size = 'md',
  className = '',
}: CharacterInfoDotProps) {
  const { openCharacterProfile } = useAtaryProfile();
  const prefersReducedMotion = useReducedMotion();
  const character = getCharacterById(characterId);
  const labelName = character?.name ?? 'Atary Niatzon';

  const tooltipAlignClass = x > 66 ? 'right-full mr-2' : 'left-full ml-2';

  const sizeClass = size === 'sm' ? 'w-6 h-6 text-xs' : 'w-7 h-7 sm:w-8 sm:h-8 text-sm';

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
          openCharacterProfile(characterId);
        }}
        aria-label={`${labelName} — open character profile`}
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
          {labelName} · Info
        </span>
      </button>
    </div>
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
  return <CharacterInfoDot characterId="atary-niatzon" x={x} y={y} size={size} className={className} />;
}

interface AtaryCoverInfoDotProps {
  /** Target point inside the natural image in percentage (0–100) */
  x: number;
  /** Target point inside the natural image in percentage (0–100) */
  y: number;
  naturalWidth: number;
  naturalHeight: number;
  /** CSS object-position normalized (0–1), e.g. object-[50%_76%] => 0.5, 0.76 */
  objectPositionX?: number;
  objectPositionY?: number;
  size?: 'sm' | 'md';
  characterId?: WorbCharacterId;
}

export function AtaryCoverInfoDot({
  x,
  y,
  naturalWidth,
  naturalHeight,
  objectPositionX = 0.5,
  objectPositionY = 0.5,
  size = 'md',
  characterId = 'atary-niatzon',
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
      {coords.visible && (
        <CharacterInfoDot characterId={characterId} x={coords.left} y={coords.top} size={size} />
      )}
    </div>
  );
}
