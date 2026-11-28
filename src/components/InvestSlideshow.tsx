import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { KeyboardEvent, useEffect, useState } from 'react';
import { RouteId } from '../data/worbData';

type SlideVariant = 'opening' | 'cadence' | 'ecosystem' | 'stance' | 'identity';

interface InvestSlide {
  id: string;
  slideLabel: string;
  kicker: string;
  variant: SlideVariant;
  headline: string;
  lead?: string;
  statements: string[];
  closingPunchline?: string;
  anchor: string;
  backgroundImage: string;
  backgroundAlt: string;
  scrimClass: string;
}

const INVEST_SLIDES: InvestSlide[] = [
  {
    id: 'why-invest-in-worb',
    slideLabel: 'Slide 0',
    kicker: 'The Meaning',
    variant: 'opening',
    headline: 'WHY INVEST IN WoRB',
    lead: 'No—we are not talking about financial investment yet.',
    statements: [
      'WoRB is a long-term creative venture.',
      'Investing in WoRB right now means choosing to witness a brand-new fictional universe grow from the ground up.',
    ],
    anchor: 'Long-Term Creative Venture · Ground-Up Universe Building',
    backgroundImage: '/assets/aistudio/Untitled_Design_-_5_afe05508.png',
    backgroundAlt: 'Minimalist charcoal-black WoRB pattern backdrop',
    scrimClass:
      'bg-[radial-gradient(ellipse_at_center,rgba(2,6,18,0.46)_0%,rgba(2,6,18,0.76)_100%)]',
  },
  {
    id: 'brand-new-fictional-universe',
    slideLabel: 'Slide 1',
    kicker: 'The Scale',
    variant: 'opening',
    headline: 'Witness the Emergence of a Brand New Fictional Universe',
    lead: 'We want to go far beyond one webcomic.',
    statements: [
      'Most creative projects orbit a single narrative.',
      'WoRB is architected as a broader fictional reality—built to house multiple interconnected stories, institutions, characters, and independent projects.',
    ],
    anchor: 'Multiple Stories · Characters · Institutions · Independent Projects',
    backgroundImage: '/assets/aistudio/Untitled_Design_-_3_e5b2ea38.png',
    backgroundAlt: 'Minimalist crimson-red WoRB pattern backdrop',
    scrimClass:
      'bg-[radial-gradient(ellipse_at_center,rgba(54,8,14,0.46)_0%,rgba(28,4,8,0.78)_100%)]',
  },
  {
    id: 'total-narrative-experimentation',
    slideLabel: 'Slide 2',
    kicker: 'Storytelling',
    variant: 'cadence',
    headline: 'TOTAL Narrative Experimentation',
    lead: 'WoRB is not an experiment in worldbuilding. It is an experiment in storytelling itself.',
    statements: [
      'Every genre is a viable way to observe the same reality.',
      'Every narrative structure is considered valid.',
      'Every scale of conflict matters.',
    ],
    closingPunchline:
      "From a student's personal crisis to the restructuring of reality itself.",
    anchor: 'Every Genre · Every Structure · Every Scale of Conflict',
    backgroundImage: '/assets/aistudio/Untitled_Design_-_6_f1980f94.png',
    backgroundAlt: 'Minimalist burnt-orange WoRB pattern backdrop',
    scrimClass:
      'bg-[radial-gradient(ellipse_at_center,rgba(64,20,0,0.5)_0%,rgba(34,10,0,0.82)_100%)]',
  },
  {
    id: 'interconnected-digital-ecosystem',
    slideLabel: 'Slide 3',
    kicker: 'Ecosystem',
    variant: 'ecosystem',
    headline: 'An Interconnected Digital Ecosystem',
    lead: "We aren't playing by traditional rules. We aren't waiting to be discovered. We're building the infrastructure that makes discovery inevitable.",
    statements: [
      'Through Operation Brightstorm, WoRB is establishing an interconnected ecosystem of stories, media, communities, experiments, and experiences from the top down—long before conventional growth would allow.',
      'Instead of waiting for a community, media network, and creative ecosystem to form around WoRB later, we are building them alongside it.',
    ],
    closingPunchline:
      "People think ecosystems are a reward for success. We think they're a prerequisite.",
    anchor: 'Operation Brightstorm · Top-to-Bottom Ecosystem Architecture',
    backgroundImage: '/assets/aistudio/Untitled_Design_-_4_10ce27ff.png',
    backgroundAlt: 'Minimalist emerald-green WoRB pattern backdrop',
    scrimClass:
      'bg-[radial-gradient(ellipse_at_center,rgba(2,42,22,0.52)_0%,rgba(2,24,12,0.82)_100%)]',
  },
  {
    id: 'not-another-generic-universe',
    slideLabel: 'Slide 4',
    kicker: 'Creative Stance',
    variant: 'stance',
    headline: "WE DON'T WANT TO BE ANOTHER GENERIC FICTIONAL UNIVERSE!",
    statements: [
      'We are unfiltered.',
      'We are unapologetically ourselves.',
      'We are not trying to please everyone.',
      'We are willing to take creative risks.',
      'We are not afraid of being criticised.',
    ],
    closingPunchline:
      'We want to be recognisable. We want to be unconventional. We want to experiment and surprise people.',
    anchor: 'Unfiltered · Creative Risks · Recognisable & Unconventional',
    backgroundImage: '/assets/aistudio/Untitled_Design_-_1_e7ba4fc4.png',
    backgroundAlt: 'Minimalist royal-blue WoRB pattern backdrop',
    scrimClass:
      'bg-[radial-gradient(ellipse_at_center,rgba(4,16,58,0.46)_0%,rgba(2,9,34,0.8)_100%)]',
  },
  {
    id: 'unforgettable-brand-identity',
    slideLabel: 'Slide 5',
    kicker: 'Identity',
    variant: 'identity',
    headline: 'An Unforgettable Brand and Identity',
    lead: 'The greatest threat to a new fictional universe is not failure.',
    statements: [
      'It is irrelevance.',
      'It is being forgotten.',
      'It is becoming interchangeable with everything else.',
    ],
    closingPunchline:
      'WoRB refuses to be interchangeable. Not because we are the biggest or the loudest—but because there is nothing else quite like us.',
    anchor: 'Instantly Recognisable · Nothing Else Quite Like Us',
    backgroundImage: '/assets/aistudio/1_176c6b1a.png',
    backgroundAlt: 'Minimalist deep-violet WoRB pattern backdrop',
    scrimClass:
      'bg-[radial-gradient(ellipse_at_center,rgba(26,6,54,0.46)_0%,rgba(14,2,34,0.8)_100%)]',
  },
];

const SLIDE_DURATION_MS = 9000;
const CINEMA_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface InvestSlideshowProps {
  onNavigate?: (route: RouteId) => void;
}

export function InvestSlideshow({ onNavigate }: InvestSlideshowProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const currentSlide = INVEST_SLIDES[activeIndex];
  const shouldAutoAdvance = !isPaused && !isHovered && !prefersReducedMotion;

  useEffect(() => {
    if (!shouldAutoAdvance) return;
    const timer = window.setTimeout(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % INVEST_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, shouldAutoAdvance]);

  function goToSlide(nextIndex: number) {
    if (nextIndex === activeIndex) return;
    setDirection(nextIndex > activeIndex ? 1 : -1);
    setActiveIndex(nextIndex);
  }

  function stepSlide(step: -1 | 1) {
    setDirection(step);
    setActiveIndex((prev) => (prev + step + INVEST_SLIDES.length) % INVEST_SLIDES.length);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLElement>) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepSlide(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepSlide(-1);
    } else if (e.key === ' ') {
      e.preventDefault();
      setIsPaused((prev) => !prev);
    }
  }

  const lineDelay = (step: number) => (prefersReducedMotion ? 0 : 0.08 + step * 0.06);

  return (
    <section
      tabIndex={0}
      aria-roledescription="carousel"
      aria-labelledby="why-invest-heading"
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative w-full min-h-[clamp(640px,88svh,880px)] flex flex-col overflow-hidden border-t-2 border-white bg-[#041138] text-white select-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#3868d6]"
    >
      {/* Full-Bleed Landscape Pattern Background */}
      <AnimatePresence mode="sync" initial={false}>
        <motion.div
          key={currentSlide.id}
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 1.06, x: direction * 28 }
          }
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 1, scale: 1.01, x: 0 }
          }
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 1, x: direction * -24 }
          }
          transition={{ duration: prefersReducedMotion ? 0.2 : 0.78, ease: CINEMA_EASE }}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src={currentSlide.backgroundImage}
            alt={currentSlide.backgroundAlt}
            referrerPolicy="no-referrer"
            className="block w-full h-full object-cover object-center"
          />
          <div aria-hidden="true" className={`absolute inset-0 ${currentSlide.scrimClass}`} />
        </motion.div>
      </AnimatePresence>

      {/* Full-Section Editorial Stage */}
      <div className="relative z-[2] w-full max-w-[1140px] mx-auto px-5 sm:px-8 py-8 sm:py-12 flex-1 flex flex-col justify-between">
        {/* Top Progress Bars, Section Heading & Slide Counter */}
        <div className="shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2
                id="why-invest-heading"
                className="text-[clamp(1.75rem,3.6vw,2.6rem)] leading-[1.08] text-white m-0 drop-shadow-[0_2px_10px_rgba(0,0,0,0.4)]"
              >
                Why Invest in WoRB
              </h2>
              <div className="flex items-center gap-2 text-sm sm:text-base font-display tracking-[0.06em] text-white/80 tabular-nums">
                <span className="text-white">{currentSlide.slideLabel}</span>
                <span aria-hidden="true" className="text-white/45">
                  ·
                </span>
                <span>{currentSlide.kicker}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={isPaused ? 'Resume slideshow autoplay' : 'Pause slideshow autoplay'}
              className="text-xs sm:text-sm font-display tracking-[0.05em] text-white/90 hover:text-white bg-white/10 hover:bg-white/20 border border-white/25 rounded-lg px-3.5 py-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors duration-150"
            >
              {isPaused ? 'Play' : 'Pause'}
            </button>
          </div>

          <div
            className="grid grid-cols-6 gap-2"
            role="tablist"
            aria-label="Choose investment slide"
          >
            {INVEST_SLIDES.map((slide, idx) => {
              const isActive = idx === activeIndex;
              const isPast = idx < activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`${slide.slideLabel}: ${slide.kicker}`}
                  onClick={() => goToSlide(idx)}
                  className="group py-2 bg-transparent border-0 cursor-pointer focus-visible:outline-none"
                >
                  <span className="relative block h-[2px] w-full rounded-full bg-white/25 overflow-hidden">
                    {isPast && <span className="block h-full w-full bg-white/80" />}
                    {isActive &&
                      (shouldAutoAdvance ? (
                        <motion.span
                          key={`${slide.id}-${activeIndex}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: SLIDE_DURATION_MS / 1000, ease: 'linear' }}
                          className="block h-full w-full bg-white origin-left"
                        />
                      ) : (
                        <span className="block h-full w-full bg-white" />
                      ))}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center High-Impact Kinetic Typography Stage */}
        <div className="my-auto py-8 sm:py-10 w-full">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentSlide.id}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
              transition={{ duration: prefersReducedMotion ? 0.15 : 0.42, ease: CINEMA_EASE }}
              className="flex flex-col md:flex-row items-center justify-between gap-8 md:gap-12"
            >
              <div className="w-full max-w-[58ch]">
                <h3 className="text-[clamp(2.15rem,5.2vw,4.15rem)] leading-[1.03] tracking-[-0.01em] text-white text-balance mt-0 mb-5 sm:mb-6 drop-shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
                  {currentSlide.headline}
                </h3>

                {currentSlide.lead && (
                  <motion.p
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.36, delay: lineDelay(0), ease: CINEMA_EASE }}
                    className="font-display text-[1.28rem] sm:text-[1.65rem] md:text-[1.85rem] leading-[1.3] text-white mt-0 mb-4 sm:mb-5 max-w-[46ch] drop-shadow-[0_2px_12px_rgba(0,0,0,0.48)]"
                  >
                    {currentSlide.lead}
                  </motion.p>
                )}

                {currentSlide.variant === 'identity' ? (
                  <div className="my-5 sm:my-6 space-y-1.5 sm:space-y-2 border-l-2 border-white/45 pl-4 sm:pl-6 max-w-[48ch]">
                    {currentSlide.statements.map((line, lineIdx) => (
                      <motion.p
                        key={lineIdx}
                        initial={prefersReducedMotion ? false : { opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.34,
                          delay: lineDelay(lineIdx + 1),
                          ease: CINEMA_EASE,
                        }}
                        className={`font-display text-[1.2rem] sm:text-[1.5rem] md:text-[1.65rem] leading-[1.35] m-0 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] ${
                          lineIdx === currentSlide.statements.length - 1
                            ? 'text-white'
                            : lineIdx === 1
                              ? 'text-white/90'
                              : 'text-white/75'
                        }`}
                      >
                        {line}
                      </motion.p>
                    ))}
                  </div>
                ) : currentSlide.variant === 'stance' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 my-5 max-w-[56ch]">
                    {currentSlide.statements.map((line, lineIdx) => (
                      <motion.p
                        key={lineIdx}
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.32,
                          delay: lineDelay(lineIdx),
                          ease: CINEMA_EASE,
                        }}
                        className="font-display text-[1.22rem] sm:text-[1.5rem] leading-[1.35] text-white/95 m-0 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
                      >
                        {line}
                      </motion.p>
                    ))}
                  </div>
                ) : (
                  <div
                    className={`${
                      currentSlide.variant === 'cadence' ? 'space-y-2' : 'space-y-3.5'
                    } max-w-[66ch]`}
                  >
                    {currentSlide.statements.map((line, lineIdx) => (
                      <motion.p
                        key={lineIdx}
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.34,
                          delay: lineDelay(lineIdx + (currentSlide.lead ? 1 : 0)),
                          ease: CINEMA_EASE,
                        }}
                        className={`${
                          currentSlide.variant === 'cadence'
                            ? 'font-display text-[1.2rem] sm:text-[1.48rem] leading-[1.38] text-white/90'
                            : 'text-[1.12rem] sm:text-[1.34rem] md:text-[1.42rem] leading-[1.56] text-white/90'
                        } m-0 drop-shadow-[0_2px_12px_rgba(0,0,0,0.48)]`}
                      >
                        {line}
                      </motion.p>
                    ))}
                  </div>
                )}

                {currentSlide.closingPunchline && (
                  <motion.p
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.38,
                      delay: lineDelay(currentSlide.statements.length + 1),
                      ease: CINEMA_EASE,
                    }}
                    className="font-display text-[1.26rem] sm:text-[1.6rem] md:text-[1.78rem] leading-[1.3] text-white mt-5 sm:mt-6 mb-0 pt-4 border-t border-white/25 max-w-[54ch] drop-shadow-[0_3px_14px_rgba(0,0,0,0.5)]"
                  >
                    {currentSlide.closingPunchline}
                  </motion.p>
                )}
              </div>

              {activeIndex === 0 && (
                <div className="shrink-0 flex items-center justify-center [perspective:900px]">
                  <motion.div
                    animate={prefersReducedMotion ? undefined : { rotateY: [0, 360] }}
                    transition={
                      prefersReducedMotion
                        ? undefined
                        : {
                            duration: 5.2,
                            ease: [0.45, 0.05, 0.55, 0.95],
                            repeat: Infinity,
                          }
                    }
                    className="will-change-transform [transform-style:preserve-3d]"
                  >
                    <img
                      src="/assets/aistudio/Text_1_5fd9fd8b.png"
                      alt="WoRB official globe and wordmark"
                      referrerPolicy="no-referrer"
                      className="block w-[220px] sm:w-[280px] md:w-[320px] lg:w-[375px] h-auto object-contain select-none border-0 bg-transparent"
                    />
                  </motion.div>
                </div>
              )}

              {activeIndex === 1 && (
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.48, delay: 0.12, ease: CINEMA_EASE }}
                  className="shrink-0 flex items-center justify-center"
                >
                  <img
                    src="/assets/aistudio/Untitled_-_5_April_2026_23.56.41_19242d2a.png"
                    alt="Ensemble cast illustration featuring characters and worlds across the WoRB universe"
                    referrerPolicy="no-referrer"
                    className="block w-[220px] sm:w-[270px] md:w-[320px] lg:w-[360px] max-h-[500px] h-auto object-contain select-none rounded-[14px] drop-shadow-[0_14px_34px_rgba(0,0,0,0.48)]"
                  />
                </motion.div>
              )}

              {activeIndex === 2 && (
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.48, delay: 0.12, ease: CINEMA_EASE }}
                  className="shrink-0 flex items-center justify-center w-full md:w-auto"
                >
                  <img
                    src="/assets/aistudio/0_78394302.jpg"
                    alt="Surreal cityscape illustration showing an oversized purple vessel hovering over skyscrapers"
                    referrerPolicy="no-referrer"
                    className="block w-full max-w-[340px] sm:max-w-[380px] lg:max-w-[440px] aspect-[4/3] object-cover select-none rounded-[14px] drop-shadow-[0_14px_34px_rgba(0,0,0,0.48)]"
                  />
                </motion.div>
              )}

              {activeIndex === 3 && (
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.48, delay: 0.12, ease: CINEMA_EASE }}
                  className="shrink-0 flex flex-col items-center md:items-end justify-center w-full md:w-auto gap-3"
                >
                  <a
                    href="#roadmap"
                    onClick={(e) => {
                      if (onNavigate) {
                        e.preventDefault();
                        onNavigate('roadmap');
                      }
                    }}
                    className="group block w-full max-w-[360px] sm:max-w-[400px] lg:max-w-[460px] rounded-[14px] overflow-hidden border border-white/25 drop-shadow-[0_14px_34px_rgba(0,0,0,0.5)] transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <img
                      src="/assets/aistudio/operation_brightstorm_cover.png"
                      alt="Operation Brightstorm Phase 1 dossier cover slide thumbnail"
                      referrerPolicy="no-referrer"
                      className="block w-full aspect-[16/9] object-cover select-none transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </a>
                  <span className="text-xs sm:text-sm font-display tracking-[0.04em] text-white/80">
                    Operation Brightstorm — Phase 1 Dossier &rarr;
                  </span>
                </motion.div>
              )}

              {activeIndex === 4 && (
                <div className="shrink-0 w-full max-w-[380px] sm:max-w-[430px] lg:max-w-[460px] grid grid-cols-2 gap-3">
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.42, delay: 0.1, ease: CINEMA_EASE }}
                  >
                    <img
                      src="/assets/aistudio/Charley_rides_the_bomb__extended__cf1fbc5d.png"
                      alt="Charley riding a glowing rocket projectile across a blue sky"
                      referrerPolicy="no-referrer"
                      className="block w-full aspect-square object-cover object-top select-none rounded-[12px] drop-shadow-[0_12px_28px_rgba(0,0,0,0.48)]"
                    />
                  </motion.div>
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.42, delay: 0.18, ease: CINEMA_EASE }}
                  >
                    <img
                      src="/assets/aistudio/Untitled_-_2_January_2024_14.41_81b2d2bb.jpg"
                      alt="Deadpan squinting yellow pufferfish artwork on deep cobalt blue"
                      referrerPolicy="no-referrer"
                      className="block w-full aspect-square object-cover object-center select-none rounded-[12px] drop-shadow-[0_12px_28px_rgba(0,0,0,0.48)]"
                    />
                  </motion.div>
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: 14 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.26, ease: CINEMA_EASE }}
                    className="col-span-2"
                  >
                    <img
                      src="/assets/aistudio/Untitled_-_22_February_2026_21.57.40_copy_53631478.png"
                      alt="Surreal cartoon cliffside mountain gag illustration"
                      referrerPolicy="no-referrer"
                      className="block w-full aspect-[16/10] object-cover object-center select-none rounded-[12px] drop-shadow-[0_12px_28px_rgba(0,0,0,0.48)]"
                    />
                  </motion.div>
                </div>
              )}

              {activeIndex === 5 && (
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.48, delay: 0.12, ease: CINEMA_EASE }}
                  className="shrink-0 flex items-center justify-center w-full md:w-auto"
                >
                  <img
                    src="/assets/aistudio/Untitled_-_1_October_2026_22.27_10eab899.JPG"
                    alt="WoRB brand display with cast characters, drone character, and squinting ruler illustration"
                    referrerPolicy="no-referrer"
                    className="block w-full max-w-[340px] sm:max-w-[390px] lg:max-w-[450px] aspect-[4/3] object-cover select-none rounded-[14px] drop-shadow-[0_14px_34px_rgba(0,0,0,0.48)]"
                  />
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Quiet Bottom Bar: Anchor, Page Links & Prev/Next Controls */}
        <div className="shrink-0 pt-5 border-t border-white/20 flex flex-wrap items-center justify-between gap-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={currentSlide.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.1 : 0.25 }}
              className="text-sm sm:text-base tracking-[0.02em] text-white/80 m-0"
            >
              {currentSlide.anchor}
            </motion.p>
          </AnimatePresence>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 ml-auto">
            {onNavigate && (
              <>
                <a
                  href="#roadmap"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('roadmap');
                  }}
                  className="font-display text-xs sm:text-sm text-white/90 hover:text-white bg-white/10 hover:bg-white/20 border border-white/25 rounded-lg px-3.5 py-2 no-underline whitespace-nowrap shrink-0 transition-colors duration-150"
                >
                  Roadmap
                </a>
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('contact');
                  }}
                  className="font-display text-xs sm:text-sm bg-white text-[#06184c] border border-white rounded-lg px-3.5 py-2 no-underline whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#dce6ff]"
                >
                  Discuss Partnership &rarr;
                </a>
              </>
            )}

            <button
              type="button"
              onClick={() => stepSlide(-1)}
              aria-label="Previous slide"
              className="w-9 h-9 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/22 text-white border border-white/25 cursor-pointer shrink-0 transition-colors duration-150"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => stepSlide(1)}
              aria-label="Next slide"
              className="w-9 h-9 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/22 text-white border border-white/25 cursor-pointer shrink-0 transition-colors duration-150"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
