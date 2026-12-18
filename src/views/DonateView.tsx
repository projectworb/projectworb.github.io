import { useRef, useState } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { Reveal } from '../components/Reveal';
import { getRoutePath, handleSpaClick, PATREON_URL, RouteId } from '../data/worbData';

interface AllocationItem {
  id: string;
  label: string;
  percentage: number;
  fillColor: string;
  sliceTextClass: string;
  swatchClass: string;
  tagline: string;
  description: string;
}

interface AllocationSlice extends AllocationItem {
  pathD: string;
  labelX: number;
  labelY: number;
  popX: number;
  popY: number;
}

const ALLOCATION_ITEMS: AllocationItem[] = [
  {
    id: 'experience',
    label: 'The WoRB Experience',
    percentage: 35,
    fillColor: '#3b78ff',
    sliceTextClass: 'fill-white',
    swatchClass: 'bg-[#3b78ff]',
    tagline: 'Creative Software & Platform Subscriptions',
    description:
      'Powering the features, illustration pipelines, and digital tools across Project WoRB that run on ongoing subscription fees.',
  },
  {
    id: 'marketing',
    label: 'Marketing',
    percentage: 22,
    fillColor: '#26c987',
    sliceTextClass: 'fill-[#031d12]',
    swatchClass: 'bg-[#26c987]',
    tagline: 'Getting WoRB Out Into the World',
    description:
      'Funding outreach, campaign promotion, and discovery touchpoints that introduce new readers and viewers to WoRB-CU.',
  },
  {
    id: 'logistics',
    label: 'Logistical Fees',
    percentage: 43,
    fillColor: '#dce8ff',
    sliceTextClass: 'fill-[#06184c]',
    swatchClass: 'bg-[#dce8ff]',
    tagline: 'Hosting, Payment Rails & Operations',
    description:
      'Supporting core servers, transaction handling, administration, and the logistical backbone behind every drop.',
  },
];

function buildPieSlices(items: AllocationItem[]): AllocationSlice[] {
  const cx = 180;
  const cy = 180;
  const radius = 165;
  const labelRadius = 104;
  let currentDeg = -90;

  return items.map((item) => {
    const sweepDeg = (item.percentage / 100) * 360;
    const startRad = (currentDeg * Math.PI) / 180;
    const endRad = ((currentDeg + sweepDeg) * Math.PI) / 180;
    const midRad = ((currentDeg + sweepDeg / 2) * Math.PI) / 180;

    const x1 = cx + radius * Math.cos(startRad);
    const y1 = cy + radius * Math.sin(startRad);
    const x2 = cx + radius * Math.cos(endRad);
    const y2 = cy + radius * Math.sin(endRad);
    const largeArcFlag = sweepDeg > 180 ? 1 : 0;

    const pathD = [
      `M ${cx} ${cy}`,
      `L ${x1.toFixed(2)} ${y1.toFixed(2)}`,
      `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
      'Z',
    ].join(' ');

    currentDeg += sweepDeg;

    return {
      ...item,
      pathD,
      labelX: cx + labelRadius * Math.cos(midRad),
      labelY: cy + labelRadius * Math.sin(midRad),
      popX: Math.cos(midRad) * 10,
      popY: Math.sin(midRad) * 10,
    };
  });
}

const ALLOCATION_SLICES = buildPieSlices(ALLOCATION_ITEMS);
const CINEMA_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface DonateViewProps {
  onNavigate?: (route: RouteId) => void;
}

export function DonateView({ onNavigate }: DonateViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLDivElement | null>(null);
  const allocationRef = useRef<HTMLElement | null>(null);
  const patronRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const heroContentY = useTransform(scrollYProgress, [0, 1], [0, 36]);

  const { scrollYProgress: allocationScroll } = useScroll({
    target: allocationRef,
    offset: ['start end', 'end start'],
  });
  const allocationBgY = useTransform(allocationScroll, [0, 1], [-48, 48]);

  const { scrollYProgress: patronScroll } = useScroll({
    target: patronRef,
    offset: ['start end', 'end start'],
  });
  const patronBgY = useTransform(patronScroll, [0, 1], [-44, 44]);

  const allocationInView = useInView(allocationRef, { once: true, amount: 0.02 });
  const patronInView = useInView(patronRef, { once: true, amount: 0.02 });

  const [activeSliceId, setActiveSliceId] = useState<string | null>(null);

  return (
    <section className="worb-view-enter" aria-labelledby="donate-title">
      {/* Hero Banner */}
      <div
        ref={heroRef}
        className="relative w-full overflow-hidden bg-[#033a1e] text-white border-b-2 border-white"
      >
        <motion.div
          aria-hidden="true"
          style={prefersReducedMotion ? undefined : { y: heroBgY }}
          className={`pointer-events-none absolute ${
            prefersReducedMotion ? 'inset-0' : '-top-[150px] inset-x-0 bottom-0'
          } bg-[url('/assets/aistudio/Untitled_Design_-_4_10ce27ff.png')] bg-cover bg-center will-change-transform`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(2,42,22,0.56)_0%,rgba(2,24,12,0.82)_100%)]"
        />
        <motion.div
          style={prefersReducedMotion ? undefined : { y: heroContentY }}
          className="relative z-[1] max-w-[1140px] mx-auto px-5 pt-24 pb-3 sm:pt-28 sm:pb-4 text-center flex flex-col items-center"
        >
          <Reveal direction="up" distance={20} mode="mount">
            <p className="text-xs sm:text-sm tracking-[0.06em] uppercase text-[#a7f3c8] font-display mt-0 mb-2">
              Independent Supporter Contributions
            </p>
            <div className="overflow-hidden">
              <motion.h1
                id="donate-title"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: prefersReducedMotion ? 0.15 : 0.65, ease: CINEMA_EASE }}
                className="text-[clamp(3.15rem,7vw,6rem)] leading-[0.98] text-white text-balance max-w-[16ch] mx-auto mt-0 mb-3 drop-shadow-[0_4px_16px_rgba(0,0,0,0.45)]"
              >
                Donate to WoRB
              </motion.h1>
            </div>
          </Reveal>
          <Reveal direction="up" distance={18} delay={0.08} mode="mount">
            <p className="text-[1.05rem] sm:text-[1.15rem] leading-[1.6] text-[#e7fbf0] max-w-[58ch] mx-auto mt-0 mb-6 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
              Every contribution helps keep Project WoRB independent—backing webcomic production,
              illustration tools, community hosting, and the upcoming WoRcyGloBedia lore archive.
            </p>
          </Reveal>
          <Reveal direction="up" distance={16} delay={0.14} mode="mount">
            <button
              type="button"
              onClick={() =>
                patronRef.current?.scrollIntoView({
                  behavior: prefersReducedMotion ? 'auto' : 'smooth',
                })
              }
              className="inline-flex items-center gap-2 font-display text-[1.18rem] bg-white text-[#06184c] border-[3px] border-white rounded-[12px] shadow-[5px_5px_0_#022412] px-6 py-2.5 cursor-pointer whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#e7fbf0] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0_#022412]"
            >
              Become a Patron Now! &darr;
            </button>
          </Reveal>
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.15 : 0.65, delay: 0.18, ease: CINEMA_EASE }}
          className="relative z-[1] max-w-[780px] mx-auto px-4 -mt-4 sm:-mt-6 flex justify-center pointer-events-none"
        >
          <img
            src="/assets/aistudio/Outro_Trio_ad63d625.png"
            width={2732}
            height={2048}
            alt="Three Project WoRB characters standing side by side along the bottom of the Donate banner"
            referrerPolicy="no-referrer"
            className="block w-full max-w-[460px] sm:max-w-[600px] lg:max-w-[680px] h-auto select-none drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)]"
          />
        </motion.div>
      </div>

      {/* Cinematic Financial Contributions Breakdown Section */}
      <section
        ref={allocationRef}
        aria-labelledby="allocation-heading"
        className="relative w-full overflow-hidden border-b-2 border-white bg-[#040710] text-white py-10 sm:py-14"
      >
        <motion.div
          aria-hidden="true"
          style={prefersReducedMotion ? undefined : { y: allocationBgY }}
          className="pointer-events-none absolute -inset-y-16 inset-x-0 will-change-transform"
        >
          <img
            src="/assets/aistudio/Untitled_Design_-_5_afe05508.png"
            alt=""
            referrerPolicy="no-referrer"
            className="block w-full h-full object-cover object-center"
          />
        </motion.div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(3,7,18,0.5)_0%,rgba(2,5,14,0.86)_100%)]"
        />

        <div className="relative z-[2] max-w-[1200px] mx-auto px-5 sm:px-8">
          {/* Animated Big Heading Block with Expressive Display + Italic Contrast */}
          <div className="pb-5 sm:pb-6 border-b border-white/15">
            <div className="max-w-[78ch]">
              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={allocationInView ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.45, ease: CINEMA_EASE }}
                className="text-xs sm:text-sm font-display tracking-[0.16em] uppercase text-[#a9c7ff] mt-0 mb-2"
              >
                Financial Contributions · 100% Accounted For
              </motion.p>

              <h2
                id="allocation-heading"
                className="text-[clamp(3.1rem,7.2vw,6.1rem)] leading-[1.02] tracking-[-0.02em] text-white text-balance m-0 drop-shadow-[0_4px_20px_rgba(0,0,0,0.55)]"
              >
                <span className="block overflow-hidden">
                  <motion.span
                    initial={prefersReducedMotion ? false : { y: '105%', opacity: 0 }}
                    animate={allocationInView ? { y: '0%', opacity: 1 } : undefined}
                    transition={{ duration: 0.62, ease: CINEMA_EASE }}
                    className="block"
                  >
                    Where Every
                  </motion.span>
                </span>
                <span className="block overflow-hidden">
                  <motion.span
                    initial={prefersReducedMotion ? false : { y: '105%', opacity: 0 }}
                    animate={allocationInView ? { y: '0%', opacity: 1 } : undefined}
                    transition={{ duration: 0.68, delay: 0.1, ease: CINEMA_EASE }}
                    className="block italic text-[#a9c7ff]"
                  >
                    Dollar Goes.
                  </motion.span>
                </span>
              </h2>
            </div>
          </div>

          {/* Interactive SVG Pie Chart + Expressive Typographic Breakdown */}
          <div className="pt-6 sm:pt-8 grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-8 lg:gap-12 items-center">
            {/* Animated Interactive Pie Chart */}
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.86, rotate: -14 }
              }
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: prefersReducedMotion ? 0.2 : 0.78, ease: CINEMA_EASE }}
              className="flex flex-col items-center justify-center"
            >
              <svg
                viewBox="0 0 360 360"
                role="img"
                aria-label="Financial contribution pie chart: 35% The WoRB Experience, 22% Marketing, 43% Logistical Fees"
                className="w-[300px] min-[400px]:w-[340px] sm:w-[400px] lg:w-[440px] xl:w-[475px] max-w-full h-auto overflow-visible drop-shadow-[0_18px_38px_rgba(0,0,0,0.55)]"
              >
                {ALLOCATION_SLICES.map((slice) => {
                  const isSliceActive = activeSliceId === slice.id;
                  const isDimmed = activeSliceId !== null && !isSliceActive;
                  return (
                    <motion.g
                      key={slice.id}
                      animate={{
                        x: isSliceActive ? slice.popX : 0,
                        y: isSliceActive ? slice.popY : 0,
                        opacity: isDimmed ? 0.52 : 1,
                      }}
                      transition={{ duration: prefersReducedMotion ? 0.1 : 0.25, ease: CINEMA_EASE }}
                      onMouseEnter={() => setActiveSliceId(slice.id)}
                      onMouseLeave={() => setActiveSliceId(null)}
                      onClick={() =>
                        setActiveSliceId((prev) => (prev === slice.id ? null : slice.id))
                      }
                      className="cursor-pointer"
                    >
                      <path
                        d={slice.pathD}
                        fill={slice.fillColor}
                        stroke="#040710"
                        strokeWidth="4"
                        strokeLinejoin="round"
                      />
                      <text
                        x={slice.labelX}
                        y={slice.labelY}
                        textAnchor="middle"
                        dominantBaseline="central"
                        className={`pointer-events-none select-none font-display text-[26px] font-normal tabular-nums ${slice.sliceTextClass}`}
                      >
                        {slice.percentage}%
                      </text>
                    </motion.g>
                  );
                })}
              </svg>
              <p className="text-xs font-display tracking-[0.08em] uppercase text-white/55 mt-3 mb-0 text-center">
                Hover or tap any slice to inspect
              </p>
            </motion.div>

            {/* Three Staggered Kinetic Breakdown Rows */}
            <div className="divide-y divide-white/15 border-y border-white/15">
              {ALLOCATION_SLICES.map((item, idx) => {
                const isActive = activeSliceId === item.id;
                const isDimmed = activeSliceId !== null && !isActive;

                return (
                  <motion.div
                    key={item.id}
                    tabIndex={0}
                    role="button"
                    aria-pressed={isActive}
                    onMouseEnter={() => setActiveSliceId(item.id)}
                    onMouseLeave={() => setActiveSliceId(null)}
                    onFocus={() => setActiveSliceId(item.id)}
                    onBlur={() => setActiveSliceId(null)}
                    onClick={() => setActiveSliceId((prev) => (prev === item.id ? null : item.id))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveSliceId((prev) => (prev === item.id ? null : item.id));
                      }
                    }}
                    initial={prefersReducedMotion ? false : { opacity: 0, x: 24 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.55,
                      delay: prefersReducedMotion ? 0 : 0.1 + idx * 0.1,
                      ease: CINEMA_EASE,
                    }}
                    className={`py-4 sm:py-5 px-3 sm:px-4 cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a9c7ff] ${
                      isActive
                        ? 'bg-white/[0.07]'
                        : isDimmed
                          ? 'opacity-60 hover:opacity-100'
                          : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex items-baseline gap-4 sm:gap-5">
                      <div className="shrink-0 flex items-baseline">
                        <span className="font-display text-[clamp(2.75rem,4.4vw,3.65rem)] leading-none text-white tabular-nums">
                          {item.percentage}
                        </span>
                        <span className="font-display italic text-2xl sm:text-3xl text-white/70 ml-0.5">
                          %
                        </span>
                      </div>

                      <div>
                        <div className="flex items-center gap-2.5 mb-0.5">
                          <span
                            aria-hidden="true"
                            className={`inline-block w-2.5 h-2.5 rounded-sm ${item.swatchClass}`}
                          />
                          <span className="font-display text-xs sm:text-sm tracking-[0.12em] uppercase text-[#a9c7ff]">
                            {item.label}
                          </span>
                        </div>
                        <p className="font-display italic text-xl sm:text-[1.4rem] leading-[1.2] text-white m-0 mb-1">
                          {item.tagline}
                        </p>
                        <p className="text-[0.94rem] leading-[1.55] text-white/75 m-0 max-w-[46ch]">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* BECOME A PATRON NOW! Section */}
      <section
        id="patron-section"
        ref={patronRef}
        aria-labelledby="patron-heading"
        className="relative w-full overflow-hidden scroll-mt-20 bg-[#d95000] text-white py-12 sm:py-16"
      >
        <motion.div
          aria-hidden="true"
          style={prefersReducedMotion ? undefined : { y: patronBgY }}
          className="pointer-events-none absolute -inset-y-16 inset-x-0 will-change-transform"
        >
          <img
            src="/assets/aistudio/Untitled_Design_-_6_f1980f94.png"
            alt=""
            referrerPolicy="no-referrer"
            className="block w-full h-full object-cover object-center"
          />
        </motion.div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(110,32,0,0.4)_0%,rgba(65,18,0,0.78)_100%)]"
        />

        <div className="relative z-[2] max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-8 lg:gap-12 items-center">
            <div className="text-left">
              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={patronInView ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.45, ease: CINEMA_EASE }}
                className="text-xs sm:text-sm font-display tracking-[0.16em] uppercase text-[#ffe4cc] mt-0 mb-2"
              >
                Ongoing Supporter Membership · Patreon
              </motion.p>

              <h2
                id="patron-heading"
                className="text-[clamp(2.9rem,6.5vw,5.35rem)] leading-[1.04] tracking-[-0.015em] text-white text-balance m-0 mb-4 drop-shadow-[0_4px_18px_rgba(65,18,0,0.55)]"
              >
                <span className="block overflow-hidden">
                  <motion.span
                    initial={prefersReducedMotion ? false : { y: '105%', opacity: 0 }}
                    animate={patronInView ? { y: '0%', opacity: 1 } : undefined}
                    transition={{ duration: 0.6, ease: CINEMA_EASE }}
                    className="block"
                  >
                    BECOME A
                  </motion.span>
                </span>
                <span className="block overflow-hidden">
                  <motion.span
                    initial={prefersReducedMotion ? false : { y: '105%', opacity: 0 }}
                    animate={patronInView ? { y: '0%', opacity: 1 } : undefined}
                    transition={{ duration: 0.66, delay: 0.08, ease: CINEMA_EASE }}
                    className="block text-[#fff2e6]"
                  >
                    PATRON NOW!
                  </motion.span>
                </span>
              </h2>

              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                animate={patronInView ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.52, delay: 0.12, ease: CINEMA_EASE }}
                className="text-[1.06rem] sm:text-[1.16rem] leading-[1.65] text-[#fff5ed] max-w-[54ch] mt-0 mb-7 drop-shadow-[0_2px_10px_rgba(65,18,0,0.45)]"
              >
                Want to back Project WoRB on an ongoing basis? Join our official Patreon to
                support regular webcomic releases, behind-the-scenes character work, and the
                long-term expansion of the WoRB Cartoon Universe.
              </motion.p>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={patronInView ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.5, delay: 0.18, ease: CINEMA_EASE }}
              >
                <a
                  href={PATREON_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-display text-[1.25rem] bg-white text-[#06184c] border-[3px] border-white rounded-[12px] shadow-[5px_5px_0_#4a1700] px-7 py-3 no-underline whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#fff0e3] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0_#4a1700]"
                >
                  Join Project WoRB on Patreon &rarr;
                </a>
                <p className="text-[0.9rem] text-[#ffe4cc] mt-4 mb-0 max-w-[46ch]">
                  Contributions via Patreon are processed under Patreon&apos;s privacy terms. See
                  our{' '}
                  <a
                    href={getRoutePath('privacy')}
                    onClick={(e) => {
                      if (onNavigate) handleSpaClick(e, 'privacy', onNavigate);
                    }}
                    className="text-white font-bold underline underline-offset-2 hover:text-[#ffe4cc]"
                  >
                    Privacy Policy
                  </a>{' '}
                  for full details.
                </p>
              </motion.div>
            </div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92, y: 18 }}
              animate={patronInView ? { opacity: 1, scale: 1, y: 0 } : undefined}
              transition={{ duration: prefersReducedMotion ? 0.2 : 0.65, ease: CINEMA_EASE }}
              className="flex items-center justify-center"
            >
              <img
                src="/assets/aistudio/patron_robot_transparent.png"
                width={1150}
                height={1232}
                alt="EO, the white WoRB robot character with glowing orange circular visor eyes"
                referrerPolicy="no-referrer"
                className="block w-full max-w-[300px] sm:max-w-[360px] lg:max-w-[390px] h-auto object-contain select-none drop-shadow-[0_18px_36px_rgba(65,18,0,0.45)]"
              />
            </motion.div>
          </div>
        </div>
      </section>
    </section>
  );
}
