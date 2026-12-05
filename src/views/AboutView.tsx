import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { MouseEvent, useEffect, useRef, useState } from 'react';
import { InvestSlideshow } from '../components/InvestSlideshow';
import { Reveal } from '../components/Reveal';
import { PageBand, WaveDivider } from '../components/SectionDivider';
import { getRoutePath, handleSpaClick, RouteId, WORB_LORE_ABRIDGED_URL } from '../data/worbData';
import { getModalCardMotion } from '../components/CardMotion';

interface AboutViewProps {
  onNavigate: (route: RouteId) => void;
}

const MAGIC_STARS = [
  { id: 's1', posClass: '-top-2.5 left-8', sizeClass: 'w-4 h-4 text-[#fde68a]', delay: 0 },
  { id: 's2', posClass: '-top-3 right-14', sizeClass: 'w-5 h-5 text-[#e9d5ff]', delay: 0.6 },
  { id: 's3', posClass: 'top-1/2 -left-3 -translate-y-1/2', sizeClass: 'w-3.5 h-3.5 text-[#93c5fd]', delay: 1.1 },
  { id: 's4', posClass: '-bottom-2.5 left-24', sizeClass: 'w-3.5 h-3.5 text-[#fbcfe8]', delay: 1.7 },
  { id: 's5', posClass: '-bottom-3 right-8', sizeClass: 'w-4 h-4 text-[#fde68a]', delay: 0.9 },
];

export function AboutView({ onNavigate }: AboutViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLDivElement | null>(null);
  const [isLoreCardOpen, setIsLoreCardOpen] = useState(false);
  const [pointerGlow, setPointerGlow] = useState<{ x: number; y: number; active: boolean }>({
    x: 180,
    y: 44,
    active: false,
  });

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const heroContentY = useTransform(scrollYProgress, [0, 1], [0, 36]);

  useEffect(() => {
    if (!isLoreCardOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsLoreCardOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLoreCardOpen]);

  function handleMagicMouseMove(e: MouseEvent<HTMLButtonElement>) {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setPointerGlow({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  }

  return (
    <section className="worb-view-enter" aria-labelledby="about-title">
      <div
        ref={heroRef}
        className="relative w-full overflow-hidden bg-[#d95000] text-white border-b-2 border-white"
      >
        <motion.div
          aria-hidden="true"
          style={prefersReducedMotion ? undefined : { y: heroBgY }}
          className={`pointer-events-none absolute ${
            prefersReducedMotion ? 'inset-0' : '-top-[150px] inset-x-0 bottom-0'
          } bg-[url('/assets/aistudio/worb_orange_landscape.png')] bg-cover bg-center will-change-transform`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(110,32,0,0.42)_0%,rgba(140,44,0,0.22)_55%,rgba(90,24,0,0.42)_100%)]"
        />
        <motion.div
          style={prefersReducedMotion ? undefined : { y: heroContentY }}
          className="relative z-[1] max-w-[1140px] mx-auto px-5 pt-28 pb-16 sm:pt-36 sm:pb-24 text-center flex flex-col items-center"
        >
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.25, rotate: -360, y: 24 }
            }
            animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.2 }
                : { type: 'spring', stiffness: 190, damping: 15, mass: 0.9 }
            }
            className="w-full flex justify-center origin-center"
          >
            <img
              src="/assets/aistudio/worcyglobedia_logo.png"
              alt="WoRcyGloBedia"
              width={2269}
              height={553}
              referrerPolicy="no-referrer"
              className="block w-[min(760px,92%)] h-auto mx-auto mb-7 drop-shadow-[0_6px_18px_rgba(65,18,0,0.45)]"
            />
          </motion.div>
          <Reveal direction="up" distance={20} delay={0.08} mode="mount">
            <h1
              id="about-title"
              className="text-[clamp(2.1rem,4.4vw,3.35rem)] leading-[1.1] text-white text-balance max-w-[26ch] mx-auto mt-0 mb-4 drop-shadow-[0_3px_12px_rgba(65,18,0,0.45)]"
            >
              We will be launching beta access to the WoRB Database
            </h1>
          </Reveal>
          <Reveal direction="up" distance={18} delay={0.14} mode="mount">
            <p className="text-[1.1rem] sm:text-[1.22rem] leading-[1.68] text-[#fff5ed] max-w-[54ch] mx-auto mt-0 mb-8 drop-shadow-[0_2px_8px_rgba(65,18,0,0.45)]">
              Get full-on free access to the lore surrounding the WoRB universe.{' '}
              <strong className="text-white tracking-[0.03em]">COMING SOON!</strong>
            </p>
          </Reveal>
          <Reveal direction="up" distance={16} delay={0.2} mode="mount" className="w-full flex flex-col items-center gap-5">
            {/* Magical WoRB Lore Portal Button */}
            <div className="relative inline-flex items-center justify-center group">
              {/* Outer Ambient Arcane Aura */}
              <motion.div
                aria-hidden="true"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { scale: [0.98, 1.05, 0.98], opacity: [0.65, 0.95, 0.65] }
                }
                transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -inset-3 rounded-[26px] bg-[radial-gradient(ellipse_at_center,rgba(129,140,248,0.68)_0%,rgba(168,85,247,0.46)_48%,rgba(250,204,21,0.18)_78%,transparent_100%)] blur-xl will-change-transform"
              />

              {/* Orbiting Starlight Sparkles */}
              {MAGIC_STARS.map((star) => (
                <motion.svg
                  key={star.id}
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : { y: [0, -6, 0], scale: [0.75, 1.18, 0.75], opacity: [0.35, 1, 0.35] }
                  }
                  transition={{
                    duration: 2.8,
                    delay: star.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className={`pointer-events-none absolute z-20 ${star.posClass} ${star.sizeClass} drop-shadow-[0_0_8px_rgba(253,230,138,0.9)]`}
                >
                  <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2L12 0Z" />
                </motion.svg>
              ))}

              <motion.button
                type="button"
                aria-expanded={isLoreCardOpen}
                aria-haspopup="dialog"
                aria-label="Open WoRB Lore preview card for direct access to WoRB Abridged"
                onClick={() => setIsLoreCardOpen(true)}
                onMouseMove={handleMagicMouseMove}
                onMouseLeave={() => setPointerGlow((prev) => ({ ...prev, active: false }))}
                whileHover={prefersReducedMotion ? undefined : { scale: 1.03, y: -3 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.985, y: 0 }}
                transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                className="relative inline-flex rounded-[20px] p-[3px] overflow-hidden border-0 bg-transparent cursor-pointer shadow-[0_14px_38px_rgba(19,12,68,0.62),0_0_24px_rgba(168,85,247,0.48)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#fde68a]"
              >
                {/* Rotating Prismatic Border */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-[120%] worb-magic-spin bg-[conic-gradient(from_0deg,#38bdf8,#6366f1,#c084fc,#fde68a,#818cf8,#38bdf8)]"
                />

                {/* Inner Magic Portal Surface */}
                <span className="relative z-10 flex items-center gap-3.5 sm:gap-5 rounded-[17px] overflow-hidden bg-[linear-gradient(125deg,#0d1b6b_0%,#251478_52%,#4b1373_100%)] px-4 sm:px-6 py-3 sm:py-3.5 text-left">
                  {/* Subtle Ensemble Cast Art Wash on Right Edge */}
                  <img
                    src="/assets/aistudio/Untitled_-_5_April_2026_23.56.41_19242d2a.png"
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="pointer-events-none absolute right-0 top-0 h-full w-[58%] object-cover object-[50%_28%] opacity-35 mix-blend-screen [mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.85)_65%,black_100%)]"
                  />

                  {/* Pointer-tracking Arcane Bloom */}
                  <motion.span
                    aria-hidden="true"
                    animate={{
                      opacity: pointerGlow.active && !prefersReducedMotion ? 1 : 0,
                      x: pointerGlow.x - 96,
                      y: pointerGlow.y - 96,
                    }}
                    transition={{ type: 'spring', stiffness: 280, damping: 26 }}
                    className="pointer-events-none absolute top-0 left-0 w-48 h-48 rounded-full bg-[radial-gradient(circle,rgba(253,230,138,0.36)_0%,rgba(168,85,247,0.18)_48%,transparent_72%)] will-change-transform"
                  />

                  {/* Diagonal Specular Sheen Sweep */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 w-24 worb-magic-sheen bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.42),transparent)]"
                  />

                  {/* Levitating WoRB Lore Emblem Artwork */}
                  <motion.span
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : { y: [0, -3, 0], rotate: [-1.5, 1.5, -1.5] }
                    }
                    transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                    className="relative z-10 shrink-0 rounded-[12px] overflow-hidden border-2 border-[#c4b5fd]/80 shadow-[0_6px_16px_rgba(12,7,48,0.65)]"
                  >
                    <img
                      src="/assets/aistudio/Indigo_pass_ca514c3d.png"
                      alt="WoRB Lore Archive emblem"
                      width={2048}
                      height={2048}
                      referrerPolicy="no-referrer"
                      className="block w-14 h-14 sm:w-16 sm:h-16 object-cover select-none"
                    />
                  </motion.span>

                  {/* Button Copy */}
                  <span className="relative z-10 flex flex-col pr-1">
                    <span className="font-display text-[11px] sm:text-xs uppercase tracking-[0.14em] text-[#fde68a] leading-tight">
                      Direct Portal · WoRB Abridged
                    </span>
                    <span className="font-display text-[1.2rem] sm:text-[1.45rem] leading-[1.12] text-white drop-shadow-[0_2px_8px_rgba(10,6,38,0.8)]">
                      Access the WoRB Lore
                    </span>
                    <span className="text-xs sm:text-[0.85rem] text-[#e0e7ff] leading-snug mt-0.5">
                      Preview WoRB Lore &rarr;
                    </span>
                  </span>

                  {/* Mini Ensemble Cast Emblem on Desktop */}
                  <span className="relative z-10 hidden sm:block shrink-0 rounded-[12px] overflow-hidden border-2 border-[#fde68a]/75 shadow-[0_6px_16px_rgba(12,7,48,0.6)]">
                    <img
                      src="/assets/aistudio/Untitled_-_5_April_2026_23.56.41_19242d2a.png"
                      alt="WoRB cast ensemble"
                      width={2480}
                      height={3508}
                      referrerPolicy="no-referrer"
                      className="block w-12 h-16 object-cover object-[50%_20%] select-none"
                    />
                  </span>
                </span>
              </motion.button>
            </div>

            <a
              href={getRoutePath('contact')}
              onClick={(e) => handleSpaClick(e, 'contact', onNavigate)}
              className="inline-block font-display text-[1.08rem] text-white/95 hover:text-white underline decoration-white/60 hover:decoration-white underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Or Enquire Now! &rarr;
            </a>
          </Reveal>
        </motion.div>
      </div>

      <PageBand tone="deep">
        <div className="max-w-[68ch] space-y-10 text-[#1e356d]">
          <div>
            <Reveal direction="up" distance={20}>
              <h2 className="text-[clamp(2rem,4.8vw,3.15rem)] text-[#06184c] mt-0 mb-4">
                What is WoRB
              </h2>
            </Reveal>
            <div className="space-y-4">
              <Reveal direction="left" distance={24} delay={0.06}>
                <p className="m-0">
                  <strong className="text-[#06184c]">Project WoRB</strong> is the organisation
                  behind the <strong className="text-[#06184c]">WoRB</strong> brand—dedicated to
                  building and consolidating the{' '}
                  <strong className="text-[#06184c]">
                    World of Rohan Baldua Cartoon Universe
                  </strong>{' '}
                  (formally called <strong className="text-[#06184c]">WoRB-CU</strong>), a new and
                  emerging fictional universe told through webcomics, stories, toons, and
                  experimental media projects.
                </p>
              </Reveal>
              <Reveal direction="right" distance={24} delay={0.12}>
                <p className="m-0">
                  As of now, WoRB stands as a long-term creative brand and passion project, rather
                  than a completed canon upfront. Ideas across WoRB-CU are always in the making and
                  are continuously refined!
                </p>
              </Reveal>
            </div>
          </div>

          <div>
            <Reveal direction="up" distance={20} delay={0.04}>
              <h2 className="text-[clamp(2rem,4.8vw,3.15rem)] text-[#06184c] mt-0 mb-4">
                Our Aim
              </h2>
            </Reveal>
            <div className="space-y-4">
              <Reveal direction="left" distance={24} delay={0.08}>
                <p className="m-0">
                  Our ongoing megafranchise is crafted to build an interconnected framework that
                  offers limitless storytelling possibilities, with franchises delving across a wide
                  variety of genres and themes.
                </p>
              </Reveal>
              <Reveal direction="right" distance={24} delay={0.14}>
                <p className="m-0">
                  Through the eventual democratization of WoRB, we aim to cultivate a diverse and
                  engaged fanbase that connects with its themes—valuing its humor, absurdity, and
                  deep storytelling.
                </p>
              </Reveal>
              <Reveal direction="left" distance={24} delay={0.18}>
                <p className="m-0">
                  Beginning with digitally produced comics, WoRB will expand across multiple
                  platforms into a phenomenon featuring WoRB-inspired adaptations across TV series,
                  films, animation, fanfics, and gaming franchises.
                </p>
              </Reveal>
            </div>
          </div>
        </div>
      </PageBand>

      <WaveDivider from="deep" to="navy" variant={1} />

      <PageBand tone="navy" isLast>
        <Reveal direction="up" distance={20}>
          <h2 className="text-[clamp(2rem,4.8vw,3.15rem)] text-[#06184c] mt-0 mb-4">
            Rohan Baldua - The Master Himself
          </h2>
        </Reveal>
        <div className="space-y-4 max-w-[68ch] text-[#1e356d]">
          <Reveal direction="left" distance={24} delay={0.08}>
            <p className="m-0">
              As of currently, Rohan Baldua sits as the sole creator and architect of this fictional
              universe, hence the namesake of WoRB (World of Rohan Baldua). The origins of WoRB have
              been derived from an imaginative project with the foundations of this legacy to take
              its earliest shape in late 2019. These imaginative ideas had evolved into concepts.
            </p>
          </Reveal>
          <Reveal direction="right" distance={24} delay={0.16}>
            <p className="m-0">
              By late 2024 till mid 2026, an extensive document which drafted an overarching
              storyline was completed to serve as the underlying blueprints for WoRB-CU as an
              ambitious, interconnected fictional universe and prospective multimedia franchise.
              Today, the WoRB brand represents the culmination of years of creative experimentation,
              conceptual development, and worldbuilding, with Project WoRB serving as the
              organisation behind it.
            </p>
          </Reveal>
        </div>
      </PageBand>

      <InvestSlideshow onNavigate={onNavigate} />

      {/* WoRB Lore Portal Card */}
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
            onClick={() => setIsLoreCardOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#060318]/85 backdrop-blur-md p-4 sm:p-6 [perspective:1400px]"
          >
            <motion.div
              {...getModalCardMotion(prefersReducedMotion)}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[680px] rounded-[24px] p-[3px] overflow-hidden shadow-[0_26px_80px_rgba(6,3,24,0.88),0_0_40px_rgba(168,85,247,0.42)] will-change-transform [transform-style:preserve-3d]"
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
                      onClick={() => setIsLoreCardOpen(false)}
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
                      onClick={() => setIsLoreCardOpen(false)}
                      className="font-display text-sm sm:text-base text-[#e0e7ff] hover:text-white bg-transparent border-0 px-2 py-1.5 cursor-pointer underline underline-offset-4 whitespace-nowrap"
                    >
                      Back to About Page
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
