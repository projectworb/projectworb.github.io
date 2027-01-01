import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { AtaryInfoDot, useAtaryProfile } from '../components/AtaryProfile';
import { getModalCardMotion } from '../components/CardMotion';
import {
  EbookReaderData,
  EbookReaderModal,
  EbookReaderSurface,
} from '../components/EbookReader';
import { Panel, PlainList } from '../components/Panel';
import { ReaderDiscretionModal } from '../components/ReaderDiscretionModal';
import { Reveal } from '../components/Reveal';
import { PageBand, WaveDivider } from '../components/SectionDivider';
import { AlertTriangle, BookOpen, Download, Eye, X } from 'lucide-react';
import {
  DISCORD_INVITE_URL,
  ComicIssue,
  getRoutePath,
  handleSpaClick,
  PATREON_URL,
  RouteId,
  THE_PRODUCT_ISSUES,
  WORB_CHARACTERS,
  WORB_PROJECTS,
  WorbCharacterId,
} from '../data/worbData';

interface TheProductViewProps {
  onNavigate: (route: RouteId) => void;
  onBackToProjects: () => void;
}

interface ProductArtwork {
  id: string;
  title: string;
  subtitle: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  atarySpot?: { x: number; y: number };
}

const HERO_ARTWORK: ProductArtwork = {
  id: 'the-product-hero-art',
  title: "Charley B'wincha & Clover — Key Hero Illustration",
  subtitle: 'Clean key art for The Product webcomic',
  src: '/assets/aistudio/image_82432ff9.png',
  alt: "Charley B'wincha riding an airborne rocket engine with Clover beside her across a bright blue sky with clouds",
  width: 2732,
  height: 2048,
};

const POSTER_ARTWORK: ProductArtwork = {
  id: 'the-product-official-poster',
  title: 'The Product — Official Cover Poster',
  subtitle: 'Vertical key poster · Story & illustrations by Rohan Baldua',
  src: '/assets/aistudio/PR_DUCT.pdf_1fa2f5be.png',
  alt: 'Official vertical cover poster for The Product webcomic by The Master Himself, featuring Charley riding a rocket, flying purple locomotives, a bearded diplomat, and the Synworld crew',
  width: 1080,
  height: 1920,
  atarySpot: { x: 50, y: 78 },
};

const SHOWCASE_ARTWORKS: ProductArtwork[] = [
  {
    id: 'the-product-title-banner',
    title: 'The Product — Title Key Visual',
    subtitle: 'Official webcomic banner · Story and Illustrations by Rohan Baldua',
    src: '/assets/aistudio/Story_and_Illustrations_by_ROHAN_BALDUA_0626de8e.png',
    alt: "The Product — Story and Illustrations by Rohan Baldua key visual featuring Charley B'wincha riding an airborne rocket engine with Clover",
    width: 1800,
    height: 1349,
  },
  {
    id: 'the-product-synworld-office',
    title: 'Synworld Office Interior',
    subtitle: 'Corporate setting in Rotopia, Roahnland',
    src: '/assets/aistudio/Office_Interior_331b05ec.jpg',
    alt: 'Synworld blue-and-yellow corporate office interior with glass partitions, desks, and a hanging globe lamp',
    width: 2732,
    height: 2048,
  },
  {
    id: 'the-product-cast-lineup',
    title: 'WoRB Lineup #1',
    subtitle: 'Atary, Charley, Rajesh, and Rosemary Sunshine',
    src: '/assets/aistudio/Untitled_-_17_July_2026_20.48.29_30c17cb1.png',
    alt: 'WoRB Lineup #1 — four WoRB characters framed inside colorful geometric triangles',
    width: 2560,
    height: 1440,
    atarySpot: { x: 29, y: 46 },
  },
  {
    id: 'the-product-anantha-aerodistrict',
    title: 'Anantha Aerodistrict',
    subtitle: 'Futuristic Roahnland skyline & transit hub',
    src: '/assets/aistudio/Untitled_-_4_July_2026_22.06.04_dd6d0cec.png',
    alt: 'Futuristic cityscape of Anantha Aerodistrict in Roahnland with high-speed rail at Anantha Central Station, aircraft, and sky-blue eagle banners',
    width: 1800,
    height: 1201,
  },
  {
    id: 'the-product-roahnland-flag',
    title: 'Official Flag of Roahnland',
    subtitle: 'Home nation of Synworld Incorporation',
    src: '/assets/aistudio/Untitled_-_1_October_2024_21.28.27_98418ab0.png',
    alt: 'Official flag of Roahnland featuring a sky-blue field, golden gear emblem, three yellow stripes, and a layered eagle coat of arms',
    width: 2732,
    height: 1750,
  },
  {
    id: 'the-product-roahnland-passport',
    title: 'Roahnland Passport',
    subtitle: 'World-building prop & national insignia',
    src: '/assets/aistudio/Untitled_-_3_October_2024_19.53_895c1842.jpg',
    alt: 'Roahnland Passport — light-blue Roahnland passport stamped with the eagle coat of arms resting on a wooden desk under warm lamp light',
    width: 2100,
    height: 2100,
  },
];

const FEATURED_CAST_IDS: WorbCharacterId[] = [
  'atary-niatzon',
  'antoinette',
  'charley',
  'rosemary-sunshine',
  'samuel-dong',
  'rajesh',
  'clover',
];

const MODAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function issueToEbook(issue: ComicIssue): EbookReaderData {
  return {
    id: issue.id,
    code: issue.code,
    title: `The Product — ${issue.title}`,
    subtitle: issue.subtitle,
    slides: issue.slides,
    pdfUrl: issue.pdfUrl,
    pdfDownloadName: issue.pdfDownloadName,
    orientation: 'portrait',
    coverSolo: true,
    contentWarning: issue.contentWarning,
    pageAltPrefix: `The Product — ${issue.title}`,
  };
}

export function TheProductView({ onNavigate, onBackToProjects }: TheProductViewProps) {
  const project = WORB_PROJECTS.find((item) => item.id === 'the-product') ?? WORB_PROJECTS[0];
  const castMembers = FEATURED_CAST_IDS.map((id) =>
    WORB_CHARACTERS.find((character) => character.id === id)
  ).filter((c): c is NonNullable<typeof c> => Boolean(c));

  const allArtworks: ProductArtwork[] = [HERO_ARTWORK, POSTER_ARTWORK, ...SHOWCASE_ARTWORKS];
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [ebookModalState, setEbookModalState] = useState<{
    issue: ComicIssue;
    pageIndex: number;
  } | null>(null);
  const [inlineIssueId, setInlineIssueId] = useState<string | null>(null);
  const [inlinePageIndex, setInlinePageIndex] = useState<number>(0);
  const [pendingWarning, setPendingWarning] = useState<{
    issue: ComicIssue;
    mode: 'modal' | 'inline';
    pageIndex: number;
  } | null>(null);
  const { openCharacterProfile } = useAtaryProfile();
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLDivElement | null>(null);

  const inlineIssue =
    inlineIssueId !== null
      ? THE_PRODUCT_ISSUES.find((item) => item.id === inlineIssueId) ?? null
      : null;

  function openEpisodeNow(issue: ComicIssue, mode: 'modal' | 'inline', pageIndex = 0) {
    if (mode === 'modal') {
      setEbookModalState({ issue, pageIndex });
      return;
    }
    setInlineIssueId(issue.id);
    setInlinePageIndex(pageIndex);
    requestAnimationFrame(() => {
      document
        .getElementById('episode-inline-reader')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function requestOpenEpisode(issue: ComicIssue, mode: 'modal' | 'inline', pageIndex = 0) {
    if (issue.contentWarning) {
      setPendingWarning({ issue, mode, pageIndex });
      return;
    }
    openEpisodeNow(issue, mode, pageIndex);
  }

  function toggleInlineEpisode(issue: ComicIssue) {
    if (inlineIssueId === issue.id) {
      setInlineIssueId(null);
      return;
    }
    requestOpenEpisode(issue, 'inline', 0);
  }

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(scrollYProgress, [0, 1], [0, -40]);

  const activeArtwork = lightboxIndex !== null ? allArtworks[lightboxIndex] ?? null : null;

  function openArtworkById(id: string) {
    const idx = allArtworks.findIndex((art) => art.id === id);
    if (idx !== -1) {
      setLightboxIndex(idx);
    }
  }

  function stepLightbox(direction: -1 | 1) {
    setLightboxIndex((prev) => {
      if (prev === null) return null;
      return (prev + direction + allArtworks.length) % allArtworks.length;
    });
  }

  useEffect(() => {
    if (lightboxIndex === null) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        stepLightbox(1);
      } else if (e.key === 'ArrowLeft') {
        stepLightbox(-1);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex]);

  function handleBackClick(e: {
    metaKey: boolean;
    ctrlKey: boolean;
    shiftKey: boolean;
    altKey: boolean;
    button: number;
    preventDefault: () => void;
  }) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onBackToProjects();
  }

  return (
    <section className="worb-view-enter" aria-labelledby="the-product-title">
      {/* 1. Full-Bleed Hero With Attached Charley & Clover Illustration as Background */}
      <div
        ref={heroRef}
        className="relative w-full overflow-hidden bg-[#1e90ff] text-white border-b-2 border-white"
      >
        <motion.div
          aria-hidden="true"
          style={prefersReducedMotion ? undefined : { y: heroBgY }}
          className={`pointer-events-none absolute ${
            prefersReducedMotion ? 'inset-0' : 'top-0 -bottom-12 inset-x-0'
          } will-change-transform`}
        >
          <img
            src={HERO_ARTWORK.src}
            alt=""
            width={HERO_ARTWORK.width}
            height={HERO_ARTWORK.height}
            fetchPriority="high"
            decoding="async"
            referrerPolicy="no-referrer"
            className="block w-full h-full object-cover object-[24%_22%] md:object-[left_22%]"
          />
        </motion.div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(4,17,56,0.08)_0%,rgba(4,17,56,0.52)_58%,rgba(4,17,56,0.92)_100%)] md:bg-[linear-gradient(to_right,rgba(4,17,56,0.0)_0%,rgba(4,17,56,0.06)_44%,rgba(4,17,56,0.78)_66%,rgba(4,17,56,0.92)_100%)]"
        />

        <div className="relative z-[1] max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 pt-72 pb-12 sm:pt-80 sm:pb-16 md:pt-28 md:pb-16 min-h-[clamp(660px,95svh,880px)] flex items-end md:items-center justify-end">
          <div className="w-full md:w-[50%] lg:w-[46%] max-w-[580px] text-left md:text-right flex flex-col gap-5">
            <Reveal direction="right" distance={20} mode="mount">
              <div className="md:flex md:justify-end mb-3">
                <a
                  href={getRoutePath('projects')}
                  onClick={handleBackClick}
                  className="inline-flex items-center gap-1.5 font-display text-sm sm:text-base text-[#dce6ff] hover:text-white no-underline underline-offset-4 hover:underline whitespace-nowrap shrink-0 drop-shadow-[0_2px_8px_rgba(2,9,34,0.85)]"
                >
                  &larr; Back to Projects
                </a>
              </div>
              <p className="text-xs sm:text-sm tracking-[0.04em] text-[#a9c7ff] font-bold mt-0 mb-2.5 drop-shadow-[0_2px_8px_rgba(2,9,34,0.85)]">
                Flagship Webcomic · Satirical Science Fiction · WoRB-CU
              </p>
              <h1
                id="the-product-title"
                className="text-[clamp(2.9rem,6vw,5rem)] leading-[1.01] text-white text-balance mt-0 mb-0 drop-shadow-[0_4px_18px_rgba(2,9,34,0.85)]"
              >
                The Product
              </h1>
            </Reveal>

            <Reveal direction="right" distance={18} delay={0.08} mode="mount">
              <p className="text-[1.06rem] sm:text-[1.16rem] leading-[1.68] text-[#eef3ff] max-w-[50ch] md:ml-auto mt-0 mb-4 drop-shadow-[0_2px_10px_rgba(2,9,34,0.88)]">
                Atary Niatzon, a 14-year-old CEO in Roahnland, launches an experimental AI chatbot
                with her Synworld colleagues. When it gets hijacked and released to the public, a
                global scandal erupts—launching them straight into an international manhunt.
              </p>
              <div className="border-t border-white/30 pt-3.5 text-sm text-[#dce6ff] tracking-[0.015em] drop-shadow-[0_2px_8px_rgba(2,9,34,0.8)]">
                <span className="font-bold text-white">Creator:</span> Rohan Baldua (The Master
                Himself)
                <span aria-hidden="true"> · </span>
                <span className="font-bold text-white">Setting:</span> Rotopia, Roahnland
                <span aria-hidden="true"> · </span>
                <span className="font-bold text-white">Timeline:</span> April 2023
              </div>
            </Reveal>

            <Reveal direction="up" distance={16} delay={0.14} mode="mount">
              <div className="flex flex-wrap items-center md:justify-end gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById('episodes')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="font-display text-[1.15rem] bg-white text-[#06184c] border-2 border-[#06184c] rounded-[10px] shadow-[4px_4px_0_#020922] px-6 py-2.5 cursor-pointer whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#dce6ff] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#020922]"
                >
                  Browse Episodes
                </button>
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById('product-synopsis')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="font-display text-[1.1rem] bg-[#041138]/85 text-white border-2 border-white rounded-[10px] shadow-[4px_4px_0_#020922] px-5 py-2.5 cursor-pointer whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#0a3ea8] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#020922]"
                >
                  Story Synopsis
                </button>
              </div>
              <div className="mt-3 flex md:justify-end">
                <button
                  type="button"
                  onClick={() => openArtworkById(HERO_ARTWORK.id)}
                  className="font-display text-sm text-[#dce6ff] hover:text-white underline underline-offset-4 bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap drop-shadow-[0_2px_8px_rgba(2,9,34,0.85)]"
                >
                  View full background artwork
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      {/* 2. Series Description (Open Layout, No Card Shape) */}
      <PageBand tone="navy">
        <div id="product-synopsis" className="scroll-mt-24">
          <Reveal direction="up" distance={18}>
            <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_0.7fr] gap-8 lg:gap-12 items-start">
              <div>
                <p className="text-xs sm:text-sm tracking-[0.04em] text-[#0a3ea8] font-bold mt-0 mb-2">
                  Series Description · Ongoing Webcomic
                </p>
                <h2 className="text-[clamp(2rem,4.4vw,3rem)] text-[#06184c] text-balance mt-0 mb-4">
                  About The Product
                </h2>

                <div className="space-y-4 text-[1.03rem] sm:text-[1.08rem] leading-[1.7] text-[#1e356d] max-w-[64ch] mb-6">
                  {project.synopsis.split('\n\n').map((paragraph, index) => (
                    <p key={index} className="m-0">
                      {paragraph}
                    </p>
                  ))}
                </div>

                <div className="border-t border-[#3868d6]/30 pt-5 mb-5">
                  <h3 className="text-[1.3rem] text-[#06184c] mt-0 mb-3">Why Read The Product</h3>
                  <PlainList items={project.highlights} />
                </div>

                <div className="border-t border-[#3868d6]/30 pt-4 text-sm text-[#0a3ea8] leading-relaxed">
                  <span className="font-bold text-[#06184c]">Core Themes:</span> Artificial
                  Intelligence
                  <span aria-hidden="true"> · </span>
                  Online Culture
                  <span aria-hidden="true"> · </span>
                  Political Extremism
                  <span aria-hidden="true"> · </span>
                  Censorship &amp; Accountability
                </div>
              </div>

              <div>
                <div className="relative w-full max-w-[340px] mx-auto lg:ml-auto rounded-[16px] overflow-hidden border-[3px] border-[#06184c] shadow-[7px_7px_0_#002e8b] bg-[#041138]">
                  <button
                    type="button"
                    onClick={() => openArtworkById(POSTER_ARTWORK.id)}
                    aria-label="Open full-size official cover poster for The Product"
                    className="group block w-full p-0 bg-transparent border-0 cursor-pointer"
                  >
                    <img
                      src={POSTER_ARTWORK.src}
                      alt={POSTER_ARTWORK.alt}
                      width={POSTER_ARTWORK.width}
                      height={POSTER_ARTWORK.height}
                      referrerPolicy="no-referrer"
                      className="block w-full h-auto transition-transform duration-300 group-hover:scale-[1.015]"
                    />
                  </button>
                  <AtaryInfoDot x={50} y={78} size="sm" />
                </div>
                <p className="text-xs sm:text-sm text-[#1e356d] text-center lg:text-right mt-2.5 mb-0">
                  Official cover poster · Tap to enlarge
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#3868d6]/30 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <div className="text-xs font-bold tracking-[0.04em] text-[#0a3ea8] mb-1">
                  Format
                </div>
                <div className="font-display text-lg text-[#06184c] mb-0.5">Ongoing Webcomic</div>
                <p className="text-sm text-[#1e356d] m-0">
                  Satirical science-fiction series inside WoRB-CU.
                </p>
              </div>
              <div>
                <div className="text-xs font-bold tracking-[0.04em] text-[#0a3ea8] mb-1">
                  Setting &amp; Era
                </div>
                <div className="font-display text-lg text-[#06184c] mb-0.5 tabular-nums">
                  Roahnland · April 2023
                </div>
                <p className="text-sm text-[#1e356d] m-0">
                  Centred on Synworld Incorporation in Rotopia.
                </p>
              </div>
              <div>
                <div className="text-xs font-bold tracking-[0.04em] text-[#0a3ea8] mb-1">
                  Story &amp; Art
                </div>
                <div className="font-display text-lg text-[#06184c] mb-0.5">Rohan Baldua</div>
                <p className="text-sm text-[#1e356d] m-0">
                  Written and illustrated by The Master Himself.
                </p>
              </div>
              <div>
                <div className="text-xs font-bold tracking-[0.04em] text-[#0a3ea8] mb-1">
                  Future Release
                </div>
                <div className="font-display text-lg text-[#06184c] mb-0.5">
                  Free Graphic Novel
                </div>
                <p className="text-sm text-[#1e356d] m-0">
                  Planned beyond Tapas once completed.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </PageBand>

      <WaveDivider from="navy" to="deep" variant={2} />

      {/* 3. Episodes List & Two-Page Ebook Access */}
      <PageBand tone="deep">
        <div id="episodes" className="scroll-mt-24">
          <Reveal direction="up" distance={18}>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
              <div>
                <p className="text-xs sm:text-sm tracking-[0.04em] text-[#0a3ea8] font-bold mt-0 mb-2 tabular-nums">
                  {THE_PRODUCT_ISSUES.length}{' '}
                  {THE_PRODUCT_ISSUES.length === 1 ? 'Episode' : 'Episodes'} Available · Two-Page
                  Ebook Format
                </p>
                <h2 className="text-[clamp(2rem,4.5vw,3.15rem)] text-[#06184c] text-balance mt-0 mb-2">
                  Episodes
                </h2>
                <p className="text-[#1e356d] max-w-[62ch] m-0">
                  Select an episode below to open it in the two-page ebook reader, preview it right
                  on this page, or download the original PDF.
                </p>
              </div>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {THE_PRODUCT_ISSUES.map((issue, idx) => {
              const isInlineOpen = inlineIssueId === issue.id;
              return (
                <Reveal
                  key={issue.id}
                  direction="up"
                  distance={18}
                  delay={idx * 0.05}
                  className="h-full"
                >
                  <article
                    aria-current={isInlineOpen ? 'true' : undefined}
                    className={`h-full bg-white rounded-[18px] overflow-hidden border-2 flex flex-col justify-between transition-all duration-150 ${
                      isInlineOpen
                        ? 'border-[#06184c] shadow-[7px_7px_0_#06184c]'
                        : 'border-[#002e8b] shadow-[5px_5px_0_#002e8b] hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="p-5 sm:p-6 flex flex-col sm:flex-row gap-5 items-start">
                      <button
                        type="button"
                        onClick={() => requestOpenEpisode(issue, 'modal', 0)}
                        aria-label={`Read ${issue.title} in two-page ebook reader`}
                        className="group relative shrink-0 w-24 sm:w-28 rounded-[10px] overflow-hidden border-2 border-[#06184c] shadow-[3px_3px_0_#002e8b] bg-[#041138] p-0 cursor-pointer"
                      >
                        <img
                          src={issue.coverImage}
                          alt={`Cover for The Product — ${issue.title}`}
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="block w-full aspect-[1191/1685] object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                        />
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="text-xs sm:text-sm font-bold tracking-[0.03em] text-[#0a3ea8] tabular-nums mb-1">
                          <span>{issue.code}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{issue.pageCount} Pages</span>
                        </div>
                        <h3 className="text-[1.45rem] sm:text-[1.6rem] leading-tight text-[#06184c] mt-0 mb-2">
                          <button
                            type="button"
                            onClick={() => requestOpenEpisode(issue, 'modal', 0)}
                            className="bg-transparent border-0 p-0 text-left font-display text-inherit cursor-pointer hover:text-[#0a3ea8] transition-colors"
                          >
                            {issue.title}
                          </button>
                        </h3>
                        <p className="text-[0.95rem] leading-[1.6] text-[#1e356d] mt-0 mb-3">
                          {issue.summary}
                        </p>
                        {issue.contentWarning && (
                          <p className="text-xs sm:text-[13px] font-bold text-[#b91c1c] flex items-start gap-1.5 m-0">
                            <AlertTriangle
                              className="w-4 h-4 shrink-0 mt-0.5 text-[#dc2626]"
                              aria-hidden="true"
                            />
                            <span>
                              Reader&rsquo;s Discretion Advised —{' '}
                              {issue.contentWarning
                                .replace(/^This may include\s+/i, '')
                                .replace(/\.$/, '')}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-5 sm:px-6 py-4 bg-[#f4f7ff] border-t border-[#3868d6]/25 flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => requestOpenEpisode(issue, 'modal', 0)}
                        className="inline-flex items-center justify-center gap-1.5 font-display text-sm bg-[#002e8b] text-white border-2 border-[#06184c] rounded-[9px] shadow-[3px_3px_0_#06184c] px-4 py-2 cursor-pointer whitespace-nowrap shrink-0 hover:bg-[#0a3ea8] transition-colors"
                      >
                        <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Read Ebook</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleInlineEpisode(issue)}
                        aria-expanded={isInlineOpen}
                        className={`inline-flex items-center justify-center gap-1.5 font-display text-sm border-2 rounded-[9px] px-3.5 py-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                          isInlineOpen
                            ? 'bg-[#dce6ff] text-[#06184c] border-[#06184c]'
                            : 'bg-white text-[#002e8b] border-[#3868d6] hover:bg-[#dce6ff] hover:border-[#002e8b]'
                        }`}
                      >
                        {isInlineOpen ? (
                          <>
                            <X className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Hide Reader</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Read on Page</span>
                          </>
                        )}
                      </button>
                      <a
                        href={issue.pdfUrl}
                        download={issue.pdfDownloadName}
                        className="inline-flex items-center justify-center gap-1.5 font-display text-sm bg-white text-[#06184c] border-2 border-[#3868d6] rounded-[9px] px-3.5 py-2 no-underline whitespace-nowrap shrink-0 hover:bg-[#eef3ff] hover:border-[#002e8b] transition-colors"
                      >
                        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>PDF</span>
                      </a>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          <p className="text-sm text-[#1e356d] mt-5 mb-0">
            Additional episodes will appear in this list as they are released.
          </p>

          {/* Expandable Inline Two-Page Ebook Reader for Selected Episode */}
          <AnimatePresence>
            {inlineIssue && (
              <motion.div
                key={inlineIssue.id}
                id="episode-inline-reader"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
                animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: MODAL_EASE }}
                className="mt-8 scroll-mt-24"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="font-display text-base sm:text-lg text-[#06184c]">
                    Now Reading: {inlineIssue.code} — {inlineIssue.title}
                  </div>
                  <button
                    type="button"
                    onClick={() => setInlineIssueId(null)}
                    className="inline-flex items-center gap-1.5 font-display text-sm bg-white text-[#06184c] border-2 border-[#06184c] rounded-[8px] px-3 py-1.5 cursor-pointer whitespace-nowrap shrink-0 hover:bg-[#dce6ff] transition-colors"
                  >
                    <X className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Close Reader</span>
                  </button>
                </div>
                <div className="rounded-[18px] overflow-hidden border-[3px] border-[#06184c] shadow-[8px_8px_0_#002e8b] bg-white">
                  <EbookReaderSurface
                    book={issueToEbook(inlineIssue)}
                    initialPage={inlinePageIndex}
                    variant="inline"
                    onPageChange={setInlinePageIndex}
                    onOpenFullscreen={(pageIndex) => openEpisodeNow(inlineIssue, 'modal', pageIndex)}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </PageBand>

      <WaveDivider from="deep" to="navy" variant={1} />

      {/* 3. Featured Cast & Characters */}
      <PageBand tone="navy">
        <Reveal direction="up" distance={18}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs sm:text-sm tracking-[0.04em] text-[#0a3ea8] font-bold mt-0 mb-2">
                Synworld Crew &amp; Core Cast
              </p>
              <h2 className="text-[clamp(2rem,4.5vw,3.15rem)] text-[#06184c] text-balance mt-0 mb-2">
                Characters in The Product
              </h2>
              <p className="text-[#1e356d] max-w-[62ch] m-0">
                Select any character below to open their official WoRB profile dossier.
              </p>
            </div>
            <div className="font-display text-sm sm:text-base text-[#0a3ea8] tabular-nums whitespace-nowrap shrink-0">
              {castMembers.length} Featured Profiles
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {castMembers.map((character, idx) => (
            <Reveal
              key={character.id}
              direction={idx % 3 === 0 ? 'left' : idx % 3 === 1 ? 'up' : 'right'}
              distance={20}
              delay={(idx % 3) * 0.05}
              className="h-full"
            >
              <article className="h-full bg-white border-2 border-[#002e8b] rounded-[18px] shadow-[6px_6px_0_#002e8b] overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5">
                <div>
                  <button
                    type="button"
                    onClick={() => openCharacterProfile(character.id)}
                    aria-label={`Open profile dossier for ${character.name}`}
                    className={`group block w-full ${character.sheetBgClass ?? 'bg-[#eef3ff]'} border-b-2 border-[#002e8b] p-0 cursor-pointer overflow-hidden`}
                  >
                    <img
                      src={character.image}
                      alt={character.imageAlt}
                      width={character.imageWidth}
                      height={character.imageHeight}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="block w-full aspect-[16/10] object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                  </button>
                  <div className="p-5 pb-3">
                    <div className="text-xs tracking-[0.02em] text-[#0a3ea8] mb-1.5">
                      {character.roleBadge}
                    </div>
                    <h3 className="text-[1.45rem] leading-tight text-[#06184c] mt-0 mb-2">
                      {character.fullName}
                    </h3>
                    <p className="text-[0.95rem] leading-[1.6] text-[#1e356d] m-0">
                      {character.tagline}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5 pt-2">
                  <button
                    type="button"
                    onClick={() => openCharacterProfile(character.id)}
                    className="font-display text-base bg-[#eef3ff] text-[#002e8b] border-2 border-[#3868d6] rounded-[9px] px-4 py-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#002e8b] hover:text-white hover:border-[#06184c]"
                  >
                    Open Profile Dossier
                  </button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </PageBand>

      <WaveDivider from="navy" to="deep" variant={2} />

      {/* 4. Official Art & Worldbuilding Showcase */}
      <PageBand tone="deep">
        <Reveal direction="up" distance={18}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs sm:text-sm tracking-[0.04em] text-[#0a3ea8] font-bold mt-0 mb-2">
                Key Visuals · Locations · Worldbuilding Props
              </p>
              <h2 className="text-[clamp(2rem,4.5vw,3.15rem)] text-[#06184c] text-balance mt-0 mb-2">
                Artwork &amp; Roahnland Visuals
              </h2>
              <p className="text-[#1e356d] max-w-[62ch] m-0">
                Explore official banners, Synworld interiors, and Roahnland world-building art tied
                to <em>The Product</em>. Select any piece to view it full-size.
              </p>
            </div>
            <a
              href={getRoutePath('gallery')}
              onClick={(e) => handleSpaClick(e, 'gallery', onNavigate)}
              className="font-display text-base text-[#002e8b] underline decoration-[#3868d6] decoration-2 underline-offset-4 hover:text-[#06184c] whitespace-nowrap shrink-0"
            >
              Browse Full WoRB Gallery &rarr;
            </a>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {SHOWCASE_ARTWORKS.map((art, idx) => (
            <Reveal
              key={art.id}
              direction="up"
              distance={20}
              delay={(idx % 3) * 0.05}
              className="h-full"
            >
              <article className="h-full bg-white border-2 border-[#002e8b] rounded-[16px] shadow-[5px_5px_0_#002e8b] overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5">
                <div className="relative bg-[#041138] border-b-2 border-[#002e8b]">
                  <button
                    type="button"
                    onClick={() => openArtworkById(art.id)}
                    aria-label={`Enlarge ${art.title}`}
                    className="group block w-full p-0 border-0 bg-transparent cursor-pointer overflow-hidden"
                  >
                    <img
                      src={art.src}
                      alt={art.alt}
                      width={art.width}
                      height={art.height}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="block w-full aspect-[4/3] object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>
                  {art.atarySpot && (
                    <AtaryInfoDot x={art.atarySpot.x} y={art.atarySpot.y} size="sm" />
                  )}
                </div>
                <div className="p-4 sm:p-5">
                  <h3 className="text-[1.25rem] leading-snug text-[#06184c] mt-0 mb-1">
                    {art.title}
                  </h3>
                  <p className="text-sm text-[#1e356d] m-0">{art.subtitle}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </PageBand>

      <WaveDivider from="deep" to="navy" variant={1} />

      {/* 5. Release Plans & Next Steps */}
      <PageBand tone="navy" isLast>
        <Reveal direction="up" distance={20}>
          <Panel variant="royal" className="p-7 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-6 lg:gap-8 items-center">
              <div>
                <p className="text-xs sm:text-sm tracking-[0.04em] text-[#0a3ea8] font-bold mt-0 mb-2">
                  Follow Production · Community &amp; Roadmap
                </p>
                <h2 className="text-[clamp(1.9rem,4vw,2.85rem)] text-[#06184c] text-balance mt-0 mb-3">
                  Stay Up to Date With The Product
                </h2>
                <p className="text-[#1e356d] max-w-[62ch] mt-0 mb-4">
                  <em>The Product</em> is actively unfolding as part of Phase 1 of Project WoRB, with
                  plans for broader publication beyond Tapas and a free digital graphic novel once
                  completed. Join the Discord hub for early drops, read the Atary case study, or
                  follow the official Roadmap dossiers.
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm sm:text-base font-display">
                  <a
                    href={getRoutePath('about')}
                    onClick={(e) => handleSpaClick(e, 'about', onNavigate)}
                    className="text-[#002e8b] underline decoration-[#3868d6] decoration-2 underline-offset-4 hover:text-[#06184c] whitespace-nowrap"
                  >
                    Read the Atary Case Study
                  </a>
                  <a
                    href={getRoutePath('roadmap')}
                    onClick={(e) => handleSpaClick(e, 'roadmap', onNavigate)}
                    className="text-[#002e8b] underline decoration-[#3868d6] decoration-2 underline-offset-4 hover:text-[#06184c] whitespace-nowrap"
                  >
                    View the Roadmaps
                  </a>
                  <a
                    href={getRoutePath('projects')}
                    onClick={handleBackClick}
                    className="text-[#002e8b] underline decoration-[#3868d6] decoration-2 underline-offset-4 hover:text-[#06184c] whitespace-nowrap"
                  >
                    All Projects
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap lg:justify-end items-center gap-3.5">
                <a
                  href={DISCORD_INVITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block font-display text-[1.12rem] bg-[#002e8b] text-white border-[3px] border-[#06184c] rounded-[10px] shadow-[4px_4px_0_#06184c] px-5 py-2.5 no-underline whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#0a3ea8] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#06184c]"
                >
                  Join the Discord Hub
                </a>
                <a
                  href={PATREON_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block font-display text-[1.12rem] bg-white text-[#06184c] border-[3px] border-[#002e8b] rounded-[10px] shadow-[4px_4px_0_#06184c] px-5 py-2.5 no-underline whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#eef3ff] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#06184c]"
                >
                  Support on Patreon
                </a>
              </div>
            </div>
          </Panel>
        </Reveal>
      </PageBand>

      {/* Lightbox Artwork Viewer */}
      <AnimatePresence>
        {activeArtwork && lightboxIndex !== null && (
          <motion.div
            key={activeArtwork.id}
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-lightbox-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: MODAL_EASE }}
            className="fixed inset-0 z-50 bg-[#020922]/90 backdrop-blur-sm p-3 sm:p-6 flex items-center justify-center overflow-y-auto [perspective:1400px]"
            onClick={() => setLightboxIndex(null)}
          >
            <motion.div
              {...getModalCardMotion(prefersReducedMotion)}
              className="w-full max-w-[1040px] bg-white text-[#06184c] border-[3px] border-[#06184c] rounded-[20px] shadow-[10px_10px_0_#002e8b] overflow-hidden my-auto will-change-transform [transform-style:preserve-3d]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-3.5 border-b-2 border-[#06184c] bg-[#eef3ff] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold tracking-[0.03em] text-[#0a3ea8] tabular-nums">
                    The Product · Artwork {lightboxIndex + 1} / {allArtworks.length}
                  </div>
                  <h3
                    id="product-lightbox-title"
                    className="font-display text-xl sm:text-2xl text-[#06184c] m-0"
                  >
                    {activeArtwork.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Close artwork viewer"
                  className="font-display text-sm sm:text-base bg-white text-[#06184c] border-2 border-[#06184c] rounded-[8px] px-4 py-1.5 cursor-pointer whitespace-nowrap shrink-0 shadow-[2px_2px_0_#06184c] hover:bg-[#dce6ff] transition-colors"
                >
                  Close
                </button>
              </div>

              <div className="bg-[#041138] border-b-2 border-[#06184c] flex items-center justify-center">
                <img
                  src={activeArtwork.src}
                  alt={activeArtwork.alt}
                  width={activeArtwork.width}
                  height={activeArtwork.height}
                  referrerPolicy="no-referrer"
                  className="block max-w-full max-h-[70svh] w-auto h-auto object-contain"
                />
              </div>

              <div className="px-5 py-3.5 bg-white flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-[#1e356d] m-0">{activeArtwork.subtitle}</p>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => stepLightbox(-1)}
                    className="font-display text-sm sm:text-base bg-[#eef3ff] text-[#002e8b] border-2 border-[#3868d6] rounded-[8px] px-3.5 py-1.5 cursor-pointer whitespace-nowrap shrink-0 hover:bg-[#002e8b] hover:text-white hover:border-[#06184c] transition-colors"
                  >
                    &larr; Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => stepLightbox(1)}
                    className="font-display text-sm sm:text-base bg-[#eef3ff] text-[#002e8b] border-2 border-[#3868d6] rounded-[8px] px-3.5 py-1.5 cursor-pointer whitespace-nowrap shrink-0 hover:bg-[#002e8b] hover:text-white hover:border-[#06184c] transition-colors"
                  >
                    Next &rarr;
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Two-Page Comic Ebook Reader Modal */}
      <AnimatePresence>
        {ebookModalState && (
          <EbookReaderModal
            book={issueToEbook(ebookModalState.issue)}
            initialPage={ebookModalState.pageIndex}
            onClose={() => setEbookModalState(null)}
          />
        )}
      </AnimatePresence>

      {/* Reader Discretion Advised Popup */}
      <AnimatePresence>
        {pendingWarning && (
          <ReaderDiscretionModal
            episodeLabel={pendingWarning.issue.code}
            episodeTitle={pendingWarning.issue.title}
            warningText={pendingWarning.issue.contentWarning}
            onCancel={() => setPendingWarning(null)}
            onConfirm={() => {
              const target = pendingWarning;
              setPendingWarning(null);
              openEpisodeNow(target.issue, target.mode, target.pageIndex);
            }}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
