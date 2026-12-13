import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { AtaryCoverInfoDot, AtaryInfoDot } from '../components/AtaryProfile';
import { getModalCardMotion } from '../components/CardMotion';
import { JoinCommunitySection } from '../components/JoinCommunitySection';
import { Reveal } from '../components/Reveal';
import { WorbLogo } from '../components/WorbLogo';
import { getRoutePath, handleSpaClick, RouteId } from '../data/worbData';

interface HomeViewProps {
  onNavigate: (route: RouteId) => void;
}

const HERO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface TitleMorphMetrics {
  heroX: number;
  heroY: number;
  welcomeX: number;
  welcomeY: number;
  heroScale: number;
  scrollStart: number;
  scrollEnd: number;
}

const EXPLORE_CARDS: {
  num: string;
  id: RouteId;
  title: string;
  description: string;
  surfaceClass: string;
  badgeClass: string;
  arrowClass: string;
}[] = [
  {
    num: '01',
    id: 'about',
    title: 'About',
    description:
      'The Master Himself’s origin story, AI-assisted workflow, and distinct narrative DNA.',
    surfaceClass: 'bg-[#f5f8ff] border-[#0a3ea8]',
    badgeClass: 'bg-[#0a3ea8] text-white',
    arrowClass: 'text-[#0a3ea8]',
  },
  {
    num: '02',
    id: 'roadmap',
    title: 'Roadmap',
    description:
      'The three-stage multi-platform expansion plan and the community democratization model.',
    surfaceClass: 'bg-white border-[#002e8b]',
    badgeClass: 'bg-[#002e8b] text-white',
    arrowClass: 'text-[#002e8b]',
  },
  {
    num: '03',
    id: 'gallery',
    title: 'WoRB Gallery',
    description:
      'Visual archive of character illustrations, studio concepts, and artwork across WoRB-CU.',
    surfaceClass: 'bg-white border-[#002e8b]',
    badgeClass: 'bg-[#002e8b] text-white',
    arrowClass: 'text-[#002e8b]',
  },
  {
    num: '04',
    id: 'contact',
    title: 'Contact',
    description:
      'Direct creator email, the official Discord hub, and the interactive inquiry form.',
    surfaceClass: 'bg-[#dce6ff]/55 border-[#06184c]',
    badgeClass: 'bg-[#06184c] text-white',
    arrowClass: 'text-[#06184c]',
  },
];

interface StageSlide {
  title: string;
  src: string;
  alt: string;
  atarySpot?: { x: number; y: number };
}

const STRATEGY_SLIDES: StageSlide[] = [
  {
    title: 'Phase 1 — The Consolidation of WoRB',
    src: '/assets/aistudio/The_Consolidation_of_WoRB___The_Consolidation_of_WoRB_bf966d75.png',
    alt: 'Project WoRB Phase 1 The Consolidation of WoRB roadmap illustration showing four characters sitting together on a park bench',
    atarySpot: { x: 28, y: 51 },
  },
  {
    title: 'Phase 1.5 — Preparing for Something Bigger',
    src: '/assets/aistudio/Phase_1.5___Preparing_for_Something_Bigger_060c7860.png',
    alt: 'Project WoRB Phase 1.5 Preparing for Something Bigger roadmap illustration with a character waiting at a bus stop',
  },
  {
    title: 'Prospects — Phases 2, 3 & 4: Expanding the Universe',
    src: '/assets/aistudio/Copy_of_Copy_of_The_Consolidation_of_WoRB___The_Consolidation_of_WoRB_9cf1a4ab.png',
    alt: 'Project WoRB Prospects Phases 2, 3, and 4 illustration depicting a futuristic city skyline with high-speed rail and aerodistrict towers',
  },
];

function useSectionParallax(distance = 52) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-distance, distance]);
  return { ref, y };
}

export function HomeView({ onNavigate }: HomeViewProps) {
  const [inspectedSlide, setInspectedSlide] = useState<StageSlide | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const stageRef = useRef<HTMLDivElement | null>(null);
  const heroParallaxRef = useRef<HTMLDivElement | null>(null);
  const heroTitleRef = useRef<HTMLSpanElement | null>(null);
  const welcomeTitleRef = useRef<HTMLHeadingElement | null>(null);
  const flyTitleRef = useRef<HTMLDivElement | null>(null);

  const heroScroll = useScroll({
    target: heroParallaxRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(heroScroll.scrollYProgress, [0, 1], [0, 260]);

  const welcomeParallax = useSectionParallax(48);
  const progressParallax = useSectionParallax(56);
  const strategyParallax = useSectionParallax(56);

  const [metrics, setMetrics] = useState<TitleMorphMetrics | null>(null);
  const metricsRef = useRef<TitleMorphMetrics | null>(null);

  const measureMorph = useCallback(() => {
    const stageEl = stageRef.current;
    const heroEl = heroTitleRef.current;
    const welcomeEl = welcomeTitleRef.current;
    if (!stageEl || !heroEl || !welcomeEl) return;

    const stageRect = stageEl.getBoundingClientRect();
    const heroRect = heroEl.getBoundingClientRect();
    const welcomeRect = welcomeEl.getBoundingClientRect();
    const flyRect = flyTitleRef.current?.getBoundingClientRect();

    const targetWidth = flyRect && flyRect.width > 0 ? flyRect.width : welcomeRect.width;
    const targetHeight = flyRect && flyRect.height > 0 ? flyRect.height : welcomeRect.height;

    if (targetWidth === 0 || targetHeight === 0 || heroRect.width === 0) return;

    const heroCenterX = heroRect.left - stageRect.left + heroRect.width / 2;
    const heroCenterY = heroRect.top - stageRect.top + heroRect.height / 2;
    const welcomeCenterX = welcomeRect.left - stageRect.left + welcomeRect.width / 2;
    const welcomeCenterY = welcomeRect.top - stageRect.top + welcomeRect.height / 2;

    const stageDocTop = stageRect.top + window.scrollY;
    const welcomeDocCenterY = stageDocTop + welcomeCenterY;
    const scrollStart = 8;
    const scrollEnd = Math.max(200, Math.round(welcomeDocCenterY - window.innerHeight * 0.44));

    const nextMetrics: TitleMorphMetrics = {
      heroX: heroCenterX - targetWidth / 2,
      heroY: heroCenterY - targetHeight / 2,
      welcomeX: welcomeCenterX - targetWidth / 2,
      welcomeY: welcomeCenterY - targetHeight / 2,
      heroScale: Math.min(1.05, Math.max(0.35, heroRect.width / targetWidth)),
      scrollStart,
      scrollEnd,
    };

    metricsRef.current = nextMetrics;
    setMetrics(nextMetrics);
  }, []);

  useLayoutEffect(() => {
    if (prefersReducedMotion) return;
    measureMorph();

    const ro = new ResizeObserver(() => measureMorph());
    if (stageRef.current) ro.observe(stageRef.current);
    if (heroTitleRef.current) ro.observe(heroTitleRef.current);
    if (welcomeTitleRef.current) ro.observe(welcomeTitleRef.current);

    let active = true;
    document.fonts?.ready.then(() => {
      if (active) measureMorph();
    });
    window.addEventListener('resize', measureMorph, { passive: true });

    return () => {
      active = false;
      ro.disconnect();
      window.removeEventListener('resize', measureMorph);
    };
  }, [measureMorph, prefersReducedMotion]);

  const { scrollY } = useScroll();
  const rawProgress = useTransform(scrollY, (latest) => {
    const m = metricsRef.current;
    if (!m) return 0;
    const span = Math.max(120, m.scrollEnd - m.scrollStart);
    return Math.min(1, Math.max(0, (latest - m.scrollStart) / span));
  });
  const progress = useSpring(rawProgress, { stiffness: 250, damping: 28, mass: 0.35 });

  const flyX = useTransform(progress, (p) => {
    const m = metricsRef.current;
    if (!m) return 0;
    const arcOffset = Math.sin(p * Math.PI) * -28;
    return m.heroX + (m.welcomeX - m.heroX) * p + arcOffset;
  });

  const flyY = useTransform(progress, (p) => {
    const m = metricsRef.current;
    if (!m) return 0;
    const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    return m.heroY + (m.welcomeY - m.heroY) * eased;
  });

  const flyScale = useTransform(progress, (p) => {
    const m = metricsRef.current;
    if (!m) return 1;
    const curve = p + Math.sin(p * Math.PI) * 0.06;
    return m.heroScale + (1 - m.heroScale) * curve;
  });

  const flyRotate = useTransform(progress, [0, 0.45, 1], [0, -2.5, 0]);
  const flyAuraOpacity = useTransform(progress, [0, 0.25, 0.55, 0.88, 1], [0, 0.75, 1, 0.55, 0]);

  useEffect(() => {
    if (!inspectedSlide) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setInspectedSlide(null);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inspectedSlide]);

  const isMorphActive = Boolean(metrics && !prefersReducedMotion);

  return (
    <section className="worb-view-enter" aria-labelledby="home-title">
      {/* Unified Hero + Welcome Morph Stage */}
      <div ref={stageRef} className="relative overflow-x-clip">
        {/* Scroll-Linked Flying "Project WoRB" Title */}
        <motion.div
          ref={flyTitleRef}
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: isMorphActive ? 1 : 0 }}
          transition={{ duration: 0.4, ease: HERO_EASE }}
          style={
            isMorphActive
              ? {
                  x: flyX,
                  y: flyY,
                  scale: flyScale,
                  rotate: flyRotate,
                }
              : undefined
          }
          className={`pointer-events-none select-none absolute top-0 left-0 z-20 origin-center font-display text-[clamp(2.75rem,8vw,6.25rem)] leading-none tracking-[0.01em] whitespace-nowrap text-white drop-shadow-[0_8px_28px_rgba(2,9,34,0.88)] ${
            isMorphActive ? 'block' : 'invisible'
          }`}
        >
          <motion.span
            aria-hidden="true"
            style={isMorphActive ? { opacity: flyAuraOpacity } : undefined}
            className="pointer-events-none absolute -inset-x-6 -inset-y-3 -z-10 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(169,199,255,0.65),rgba(56,104,214,0.38)_48%,transparent_76%)] blur-xl"
          />
          Project WoRB
        </motion.div>

        {/* 1. Parallax Hero Banner */}
        <div
          ref={heroParallaxRef}
          className="relative h-[clamp(560px,100svh,940px)] overflow-hidden bg-[#041138] leading-none border-b-2 border-white"
        >
          <motion.div
            style={prefersReducedMotion ? undefined : { y: heroBgY }}
            className="pointer-events-none absolute -top-[260px] inset-x-0 bottom-0"
          >
            <img
              src="/assets/aistudio/unnamed_7623f1b8.png"
              width={1683}
              height={935}
              fetchPriority="high"
              alt="Two cartoon characters holding hands and running down a path toward a glowing sunset over mountains and a lake"
              className="block w-full h-full object-cover object-[50%_76%]"
            />
          </motion.div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(2,9,34,0.52),rgba(4,17,56,0.2)_28%,rgba(4,17,56,0)_54%,rgba(0,3,12,0.72)_100%)]"
          />
          <motion.div
            style={prefersReducedMotion ? undefined : { y: heroBgY }}
            className="pointer-events-none absolute -top-[260px] inset-x-0 bottom-0 z-[3]"
          >
            <AtaryCoverInfoDot
              x={31}
              y={62}
              naturalWidth={1683}
              naturalHeight={935}
              objectPositionX={0.5}
              objectPositionY={0.76}
            />
          </motion.div>
          <div className="pointer-events-none absolute z-[2] top-[90px] sm:top-[108px] left-1/2 -translate-x-1/2 w-full max-w-[94%] px-4 flex flex-row items-center justify-center gap-3.5 sm:gap-6">
            <WorbLogo
              className="shrink-0 w-[clamp(72px,10vw,132px)] h-auto aspect-[300/390] drop-shadow-[0_4px_14px_rgba(2,9,34,0.85)]"
              label="Project WoRB logo"
            />
            <h1
              id="home-title"
              className="m-0 leading-none text-white"
            >
              <span
                ref={heroTitleRef}
                className={`inline-block text-[clamp(2.4rem,6.8vw,5.4rem)] leading-none tracking-[0.01em] whitespace-nowrap text-white drop-shadow-[0_6px_18px_rgba(2,9,34,0.92)] transition-opacity duration-200 ${
                  isMorphActive ? 'opacity-0' : 'opacity-100'
                }`}
              >
                Project WoRB
              </span>{' '}
              <span className="block text-[clamp(0.95rem,2vw,1.4rem)] leading-tight tracking-[0.03em] text-[#dce6ff] mt-1.5 drop-shadow-[0_3px_12px_rgba(2,9,34,0.92)]">
                - The Home of WoRB
              </span>
            </h1>
          </div>

          <button
            type="button"
            onClick={() =>
              document.getElementById('welcome-section')?.scrollIntoView({ behavior: 'smooth' })
            }
            aria-label="Scroll to Welcome To Project WoRB"
            className="absolute z-[3] bottom-5 left-1/2 -translate-x-1/2 inline-flex flex-col items-center gap-1.5 bg-transparent border-0 p-2 text-[#dce6ff] hover:text-white transition-colors duration-150 cursor-pointer"
          >
            <span className="font-display text-sm sm:text-base tracking-[0.05em] whitespace-nowrap drop-shadow-[0_2px_8px_rgba(2,9,34,0.9)]">
              Scroll to Enter WoRB
            </span>
            <svg
              className="w-5 h-5 drop-shadow-[0_2px_8px_rgba(2,9,34,0.9)]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        </div>

        {/* 2. Welcome To Project WoRB */}
        <div
          id="welcome-section"
          ref={welcomeParallax.ref}
          className="relative w-full overflow-hidden bg-[#00030c] border-b-2 border-white"
        >
          <motion.div
            aria-hidden="true"
            style={prefersReducedMotion ? undefined : { y: welcomeParallax.y }}
            className="pointer-events-none absolute -inset-y-16 inset-x-0"
          >
            <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[max(130vw,820px)] aspect-square rotate-90 bg-[url('/assets/aistudio/Untitled_Design_-_5_afe05508.png')] bg-cover bg-center opacity-25" />
          </motion.div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(10,62,168,0.34),rgba(0,3,12,0.92)_70%)]"
          />
          <div className="relative z-[1] max-w-[900px] mx-auto px-5 py-20 sm:py-28 text-center">
            <Reveal direction="down" distance={16} delay={0.05}>
              <div className="font-display text-[1.85rem] sm:text-[2.45rem] leading-tight text-[#a9c7ff] mb-2">
                Welcome To
              </div>
            </Reveal>
            <h2
              ref={welcomeTitleRef}
              className={`font-display text-[clamp(2.75rem,8vw,6.25rem)] leading-none tracking-[0.01em] whitespace-nowrap text-white mt-0 mb-7 drop-shadow-[0_12px_40px_rgba(56,104,214,0.45)] transition-opacity duration-200 ${
                isMorphActive ? 'opacity-0' : 'opacity-100'
              }`}
            >
              Project WoRB
            </h2>
          <div className="space-y-5 text-[1.08rem] sm:text-[1.2rem] leading-[1.72] text-[#dce6ff] max-w-[60ch] mx-auto">
            <motion.p
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, delay: 0.16, ease: HERO_EASE }}
              className="m-0 border-[#ffffff]"
            >
              <strong className="text-white">Project WoRB</strong> is the organisation behind the{' '}
              <strong className="text-white">WoRB</strong> brand—where we&apos;re building something
              wild, colorful, and completely new: the{' '}
              <em className="italic font-semibold text-white underline decoration-[#3868d6] decoration-2 underline-offset-4">
                World of Rohan Baldua Cartoon Universe
              </em>{' '}
              <span className="text-white">(WoRB-CU)</span>.
            </motion.p>
            <motion.p
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, delay: 0.22, ease: HERO_EASE }}
              className="m-0"
            >
              Think interconnected stories, unforgettable characters, and a world that&apos;s just
              waiting to be explored.
            </motion.p>
            <motion.p
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, delay: 0.28, ease: HERO_EASE }}
              className="m-0"
            >
              We&apos;re at the very beginning of this journey, and we want YOU to be part of it
              from the ground up. Stick around—things are about to get interesting.
            </motion.p>
          </div>
          <Reveal direction="up" distance={18} delay={0.34} className="mt-9">
            <a
              href={getRoutePath('about')}
              onClick={(e) => handleSpaClick(e, 'about', onNavigate)}
              className="inline-block font-display text-[1.25rem] bg-white text-[#06184c] border-[3px] border-white rounded-[12px] shadow-[5px_5px_0_#3868d6] px-7 py-2.5 no-underline whitespace-nowrap transition-all duration-150 hover:bg-[#dce6ff] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0_#3868d6]"
            >
              Find out more
            </a>
          </Reveal>
        </div>
      </div>
      </div>

      {/* 3. WoRB is now in Progress! */}
      <div
        ref={progressParallax.ref}
        className="relative w-full overflow-hidden bg-[#041138] border-b-2 border-white"
      >
        <motion.div
          aria-hidden="true"
          style={prefersReducedMotion ? undefined : { y: progressParallax.y }}
          className="pointer-events-none absolute -inset-y-20 inset-x-0 scale-[1.06] bg-[url('/assets/aistudio/Untitled_Design_-_1_e7ba4fc4.png')] bg-cover bg-center opacity-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_50%,rgba(56,104,214,0.28),rgba(2,9,34,0.72)_75%)]"
        />
        <div className="relative z-[1] max-w-[1140px] mx-auto px-5 py-20 sm:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-10 lg:gap-14 items-center">
            <Reveal direction="left" distance={32} delay={0.08}>
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-3 rounded-[28px] bg-gradient-to-tr from-[#3868d6]/50 via-[#a9c7ff]/25 to-transparent blur-xl opacity-80"
                />
                <div className="relative rounded-[22px] overflow-hidden border-[3px] border-white bg-[#041138] shadow-[10px_10px_0_#020922]">
                  <img
                    src="/assets/aistudio/NARRATIVE_FUEL_dce32d9c.jpg"
                    width={2732}
                    height={2048}
                    alt="Cartoon characters in the WoRB studio holding Narrative Fuel beside a sketch easel and a glowing WoRB In Progress wall display"
                    className="block w-full aspect-[4/3] object-cover"
                  />
                  <AtaryInfoDot x={20} y={52} />
                </div>
              </div>
            </Reveal>

            <div className="text-left lg:text-right">
              <Reveal direction="right" distance={28} delay={0.1}>
                <span className="inline-block text-xs sm:text-sm uppercase tracking-[0.22em] text-[#a9c7ff] mb-3">
                  Production Update
                </span>
                <h2 className="font-display text-[clamp(2.7rem,5.6vw,4.55rem)] leading-[1.03] text-white mt-0 mb-5 drop-shadow-[0_6px_18px_rgba(2,9,34,0.75)]">
                  WoRB is now in Progress!
                </h2>
              </Reveal>
              <Reveal direction="right" distance={26} delay={0.18}>
                <p className="text-[1.0625rem] sm:text-[1.15rem] leading-[1.68] text-[#dce6ff] max-w-[50ch] lg:ml-auto mb-8">
                  Core stories, character designs, serialized webcomics, and early “toons” are
                  actively taking shape across the WoRB Cartoon Universe. Check out the creative
                  workstreams and formats currently in development.
                </p>
              </Reveal>
              <Reveal direction="up" distance={18} delay={0.26}>
                <div>
                  <a
                    href={getRoutePath('projects')}
                    onClick={(e) => handleSpaClick(e, 'projects', onNavigate)}
                    className="inline-block font-display text-[1.25rem] bg-white text-[#06184c] border-[3px] border-white rounded-[12px] shadow-[5px_5px_0_#020922] px-7 py-2.5 no-underline whitespace-nowrap transition-all duration-150 hover:bg-[#dce6ff] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0_#020922]"
                  >
                    Explore Projects
                  </a>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </div>

      {/* 4. OUR STRATEGY HAS BEEN RELEASED */}
      <div
        ref={strategyParallax.ref}
        className="relative w-full overflow-hidden bg-[#2b0859] border-b-2 border-white"
      >
        <motion.div
          aria-hidden="true"
          style={prefersReducedMotion ? undefined : { y: strategyParallax.y }}
          className="pointer-events-none absolute -inset-y-20 inset-x-0 scale-[1.06] bg-[url('/assets/aistudio/1_176c6b1a.png')] bg-cover bg-center opacity-90"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,rgba(14,2,34,0.82)_0%,rgba(24,4,56,0.52)_55%,rgba(14,2,34,0.38)_100%)]"
        />
        <div className="relative z-[1] max-w-[1140px] mx-auto px-5 py-20 sm:py-28 text-left">
          <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-12 items-center">
            <div>
              <Reveal direction="left" distance={28} delay={0.06}>
                <span className="inline-block text-xs sm:text-sm uppercase tracking-[0.22em] text-[#e5d4ff] mb-3">
                  Master Plan
                </span>
                <h2 className="font-display text-[clamp(2.6rem,5.5vw,4.45rem)] leading-[1.04] tracking-[0.015em] text-white mt-0 mb-5 drop-shadow-[0_6px_22px_rgba(14,2,34,0.75)]">
                  OUR STRATEGY HAS BEEN RELEASED
                </h2>
              </Reveal>
              <Reveal direction="left" distance={24} delay={0.14}>
                <p className="text-[1.0625rem] sm:text-[1.15rem] leading-[1.68] text-[#f0e6ff] max-w-[52ch] mb-8">
                  Discover Project WoRB&apos;s three-stage multi-platform expansion plan and
                  community-driven democratization model—from serialized webcomics and written lore
                  to animated series, films, and interactive worlds.
                </p>
              </Reveal>
              <Reveal direction="up" distance={18} delay={0.22}>
                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href={getRoutePath('roadmap')}
                    onClick={(e) => handleSpaClick(e, 'roadmap', onNavigate)}
                    className="inline-block font-display text-[1.25rem] bg-white text-[#06184c] border-[3px] border-white rounded-[12px] shadow-[5px_5px_0_#140330] px-7 py-2.5 no-underline whitespace-nowrap transition-all duration-150 hover:bg-[#efe6ff] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0_#140330]"
                  >
                    Read the Roadmap
                  </a>
                  <span className="text-sm text-[#e5d4ff]/90">
                    Click any frame to inspect &rarr;
                  </span>
                </div>
              </Reveal>
            </div>

            <div className="w-full max-w-[580px] mx-auto lg:ml-auto py-2">
              <div className="flex items-start">
                <Reveal direction="left" distance={26} delay={0.1} className="w-[56%] relative z-10 shrink-0">
                  <div className="relative rounded-[16px] overflow-hidden border-[3px] border-white bg-[#19043a] shadow-[8px_8px_0_#140330] -rotate-3">
                    <button
                      type="button"
                      onClick={() => setInspectedSlide(STRATEGY_SLIDES[0])}
                      aria-label={`Inspect ${STRATEGY_SLIDES[0].title}`}
                      className="block w-full p-0 m-0 bg-transparent border-0 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/80"
                    >
                      <img
                        src={STRATEGY_SLIDES[0].src}
                        width={1920}
                        height={1080}
                        alt={STRATEGY_SLIDES[0].alt}
                        className="block w-full aspect-video object-cover"
                      />
                    </button>
                    {STRATEGY_SLIDES[0].atarySpot && (
                      <AtaryInfoDot
                        x={STRATEGY_SLIDES[0].atarySpot.x}
                        y={STRATEGY_SLIDES[0].atarySpot.y}
                        size="sm"
                      />
                    )}
                  </div>
                </Reveal>

                <Reveal
                  direction="right"
                  distance={26}
                  delay={0.18}
                  className="w-[56%] relative z-20 -ml-[12%] mt-6 sm:mt-8 shrink-0"
                >
                  <button
                    type="button"
                    onClick={() => setInspectedSlide(STRATEGY_SLIDES[1])}
                    aria-label={`Inspect ${STRATEGY_SLIDES[1].title}`}
                    className="block w-full p-0 m-0 bg-transparent border-0 cursor-pointer text-left rounded-[16px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/80"
                  >
                    <div className="rounded-[16px] overflow-hidden border-[3px] border-white bg-[#19043a] shadow-[8px_8px_0_#140330] rotate-3">
                      <img
                        src={STRATEGY_SLIDES[1].src}
                        width={1920}
                        height={1080}
                        alt={STRATEGY_SLIDES[1].alt}
                        className="block w-full aspect-video object-cover"
                      />
                    </div>
                  </button>
                </Reveal>
              </div>

              <Reveal
                direction="up"
                distance={26}
                delay={0.26}
                className="w-[68%] mx-auto -mt-6 sm:-mt-8 relative z-30"
              >
                <button
                  type="button"
                  onClick={() => setInspectedSlide(STRATEGY_SLIDES[2])}
                  aria-label={`Inspect ${STRATEGY_SLIDES[2].title}`}
                  className="block w-full p-0 m-0 bg-transparent border-0 cursor-pointer text-left rounded-[16px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/80"
                >
                  <div className="rounded-[16px] overflow-hidden border-[3px] border-white bg-[#19043a] shadow-[10px_10px_0_#140330] -rotate-1">
                    <img
                      src={STRATEGY_SLIDES[2].src}
                      width={1920}
                      height={1080}
                      alt={STRATEGY_SLIDES[2].alt}
                      className="block w-full aspect-video object-cover"
                    />
                  </div>
                </button>
              </Reveal>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Explore the app */}
      <div className="w-full overflow-x-clip bg-[#eef3ff] text-[#06184c] py-16 sm:py-24">
        <div className="max-w-[1100px] mx-auto px-5">
          <Reveal direction="down" distance={18}>
            <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="inline-block text-xs sm:text-sm uppercase tracking-[0.22em] text-[#0a3ea8] mb-2">
                  Navigate the Universe
                </span>
                <h2 className="text-[clamp(2.3rem,5vw,3.6rem)] text-[#06184c] m-0">
                  Explore the app
                </h2>
              </div>
              <p className="text-[#1e356d] m-0 max-w-sm">
                Dive into the story, roadmap dossiers, artwork gallery, and ways to connect.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {EXPLORE_CARDS.map((card, idx) => (
              <Reveal
                key={card.id}
                direction={idx % 2 === 0 ? 'left' : 'right'}
                distance={24}
                delay={idx * 0.06}
                className="h-full"
              >
                <a
                  href={getRoutePath(card.id)}
                  onClick={(e) => handleSpaClick(e, card.id, onNavigate)}
                  className={`group border-2 rounded-[20px] shadow-[7px_7px_0_#002e8b] p-7 text-[#06184c] h-full flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-[10px_10px_0_#002e8b] no-underline ${card.surfaceClass}`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span
                        className={`font-display text-sm tracking-widest px-3 py-1 rounded-[8px] ${card.badgeClass}`}
                      >
                        {card.num}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`text-xl transition-transform duration-200 group-hover:translate-x-1 ${card.arrowClass}`}
                      >
                        &rarr;
                      </span>
                    </div>
                    <h3 className="text-[2rem] mb-2 text-[#002e8b] group-hover:underline decoration-[#3868d6]/70 underline-offset-4">
                      {card.title}
                    </h3>
                    <p className="text-[#1e356d] m-0">{card.description}</p>
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </div>

      {/* 6. JOIN THE COMMUNITY */}
      <JoinCommunitySection />

      {/* Storyboard Inspection Modal */}
      <AnimatePresence>
        {inspectedSlide && (
          <motion.div
            key={inspectedSlide.src}
            role="dialog"
            aria-modal="true"
            aria-labelledby="stage-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: HERO_EASE }}
            onClick={() => setInspectedSlide(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#020922]/88 backdrop-blur-md p-4 [perspective:1400px]"
          >
            <motion.div
              {...getModalCardMotion(prefersReducedMotion)}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl rounded-[20px] border-[3px] border-white bg-[#041138] text-white p-4 sm:p-6 shadow-[0_24px_80px_rgba(0,0,0,0.85)] will-change-transform [transform-style:preserve-3d]"
            >
              <div className="flex items-center justify-between gap-4 mb-4">
                <h3 id="stage-modal-title" className="font-display text-2xl sm:text-3xl text-white m-0">
                  {inspectedSlide.title}
                </h3>
                <button
                  type="button"
                  onClick={() => setInspectedSlide(null)}
                  className="font-display text-lg px-4 py-1.5 rounded-[10px] bg-white text-[#06184c] border-2 border-white hover:bg-[#dce6ff] cursor-pointer shrink-0"
                >
                  Close
                </button>
              </div>
              <div className="relative rounded-[14px] overflow-hidden border-2 border-[#3868d6]">
                <img
                  src={inspectedSlide.src}
                  width={1920}
                  height={1080}
                  alt={inspectedSlide.alt}
                  className="block w-full aspect-video object-cover"
                />
                {inspectedSlide.atarySpot && (
                  <AtaryInfoDot
                    x={inspectedSlide.atarySpot.x}
                    y={inspectedSlide.atarySpot.y}
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
