import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { AtaryInfoDot } from '../components/AtaryProfile';
import { getModalCardMotion } from '../components/CardMotion';
import { Panel, PlainList } from '../components/Panel';
import { Reveal } from '../components/Reveal';
import { PageBand, WaveDivider } from '../components/SectionDivider';
import {
  getRoutePath,
  handleSpaClick,
  ROADMAP_DOSSIERS,
  RoadmapDossier,
  RouteId,
  YOUTUBE_URL,
} from '../data/worbData';

interface RoadmapViewProps {
  onNavigate: (route: RouteId) => void;
}

interface PdfModalState {
  dossier: RoadmapDossier;
  pageIndex: number;
}

const MODAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function RoadmapView({ onNavigate }: RoadmapViewProps) {
  const [selectedDossierId, setSelectedDossierId] = useState<string>(ROADMAP_DOSSIERS[0].id);
  const [readerMode, setReaderMode] = useState<'breakdown' | 'slides'>('breakdown');
  const [inlineSlideIndex, setInlineSlideIndex] = useState<number>(0);
  const [pdfModal, setPdfModal] = useState<PdfModalState | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLDivElement | null>(null);
  const videoSectionRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(scrollYProgress, [0, 1], [0, 140]);

  const videoScroll = useScroll({
    target: videoSectionRef,
    offset: ['start end', 'end start'],
  });
  const videoBgY = useTransform(videoScroll.scrollYProgress, [0, 1], [-48, 48]);

  const activeDossier =
    ROADMAP_DOSSIERS.find((dossier) => dossier.id === selectedDossierId) ?? ROADMAP_DOSSIERS[0];

  function openPdfViewer(dossier: RoadmapDossier, startPage = 0) {
    setPdfModal({ dossier, pageIndex: startPage });
  }

  function stepModalSlide(direction: -1 | 1) {
    setPdfModal((prev) => {
      if (!prev) return prev;
      const total = prev.dossier.slides.length;
      const next = (prev.pageIndex + direction + total) % total;
      return { ...prev, pageIndex: next };
    });
  }

  function stepInlineSlide(direction: -1 | 1) {
    const total = activeDossier.slides.length;
    setInlineSlideIndex((prev) => (prev + direction + total) % total);
  }

  useEffect(() => {
    if (!pdfModal) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setPdfModal(null);
      } else if (e.key === 'ArrowRight') {
        stepModalSlide(1);
      } else if (e.key === 'ArrowLeft') {
        stepModalSlide(-1);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pdfModal]);

  function handleSelectDossier(
    dossierId: string,
    options?: { scrollToReader?: boolean; mode?: 'breakdown' | 'slides' }
  ) {
    setSelectedDossierId(dossierId);
    setInlineSlideIndex(0);
    if (options?.mode) {
      setReaderMode(options.mode);
    }
    if (options?.scrollToReader) {
      requestAnimationFrame(() => {
        document.getElementById('dossier-reader')?.scrollIntoView({ behavior: 'smooth' });
      });
    }
  }

  return (
    <section className="worb-view-enter" aria-labelledby="roadmap-title">
      {/* 1. Roadmap Dossiers Parallax Hero */}
      <div
        ref={heroRef}
        className="relative w-full overflow-hidden bg-[#2b0859] text-white border-b-2 border-white"
      >
        <motion.div
          aria-hidden="true"
          style={prefersReducedMotion ? undefined : { y: heroBgY }}
          className={`pointer-events-none absolute ${
            prefersReducedMotion ? 'inset-0' : '-top-[140px] inset-x-0 bottom-0'
          } bg-[url('/assets/aistudio/1_176c6b1a.png')] bg-cover bg-center will-change-transform`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(14,2,34,0.82)_0%,rgba(34,7,76,0.68)_55%,rgba(14,2,34,0.84)_100%)]"
        />
        <div className="relative z-[1] max-w-[1140px] mx-auto px-5 pt-28 pb-16 sm:pt-36 sm:pb-24">
          <Reveal direction="up" distance={18} mode="mount">
            <p className="text-xs sm:text-sm tracking-[0.04em] text-[#e5d4ff] font-bold mt-0 mb-3 drop-shadow-[0_1px_4px_rgba(14,2,34,0.8)]">
              Official Strategy Archive · Four Published Dossiers
            </p>
            <h1
              id="roadmap-title"
              className="text-[clamp(2.75rem,6.2vw,4.75rem)] leading-[1.03] text-white text-balance mt-0 mb-5 drop-shadow-[0_3px_14px_rgba(14,2,34,0.75)]"
            >
              Project WoRB Roadmaps
            </h1>
          </Reveal>
          <Reveal direction="up" distance={18} delay={0.08} mode="mount">
            <p className="text-[1.05rem] sm:text-[1.16rem] leading-[1.7] text-[#f0e6ff] max-w-[66ch] mt-0 mb-7 drop-shadow-[0_2px_8px_rgba(14,2,34,0.8)]">
              Explore the four official Project WoRB Dossiers governing how the{' '}
              <strong className="text-white">World of Rohan Baldua Cartoon Universe</strong> grows—from
              Phase 1 Consolidation and Operation Brightstorm through Phase 1.5 organisational
              restructuring and long-term Phases 2, 3, and 4 prospects. Progression is guided by
              completed objectives rather than fixed deadlines.
            </p>
          </Reveal>
          <Reveal direction="up" distance={16} delay={0.14} mode="mount">
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('dossiers-hub')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="font-display text-[1.18rem] bg-white text-[#2b0859] border-2 border-[#06184c] rounded-[10px] shadow-[4px_4px_0_#06184c] px-6 py-2.5 cursor-pointer whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#f0e6ff] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#06184c]"
              >
                Browse All 4 Dossiers
              </button>
              <button
                type="button"
                onClick={() => openPdfViewer(ROADMAP_DOSSIERS[0], 0)}
                className="font-display text-[1.12rem] bg-[#140222]/85 text-white border-2 border-white rounded-[10px] shadow-[4px_4px_0_#06184c] px-5 py-2.5 cursor-pointer whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#3e0b82] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#06184c]"
              >
                Open Phase 1 Deck
              </button>
            </div>
          </Reveal>
        </div>
      </div>

      {/* 2. Featured Roadmap Video */}
      <div
        id="roadmap-video"
        ref={videoSectionRef}
        className="relative w-full overflow-hidden bg-[#033a1e] text-white border-b-2 border-white scroll-mt-20"
      >
        <motion.div
          aria-hidden="true"
          style={prefersReducedMotion ? undefined : { y: videoBgY }}
          className={`pointer-events-none absolute ${
            prefersReducedMotion ? 'inset-0' : '-inset-y-16 inset-x-0 scale-[1.06]'
          } bg-[url('/assets/aistudio/Untitled_Design_-_4_10ce27ff.png')] bg-cover bg-center opacity-90 will-change-transform`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(2,42,22,0.52)_0%,rgba(2,24,12,0.82)_100%)]"
        />
        <div className="relative z-[1] max-w-[1060px] mx-auto px-5 py-12 sm:py-16">
          <Reveal direction="up" distance={18}>
            <div className="mb-7">
              <p className="text-xs sm:text-sm tracking-[0.04em] text-[#a7f3c8] font-bold mt-0 mb-2 drop-shadow-[0_1px_4px_rgba(2,24,12,0.85)]">
                Featured Roadmap Presentation · YouTube
              </p>
              <h2 className="text-[clamp(2rem,4.6vw,3.15rem)] leading-[1.08] text-white text-balance mt-0 mb-3 drop-shadow-[0_3px_14px_rgba(2,24,12,0.75)]">
                WoRBMas 2026: The Road Ahead for WoRB
              </h2>
              <p className="text-[1.03rem] sm:text-[1.1rem] leading-[1.65] text-[#e7fbf0] max-w-[66ch] mt-0 mb-5 drop-shadow-[0_2px_8px_rgba(2,24,12,0.7)]">
                Watch the official roadmap presentation covering where Project WoRB and the
                WoRB Cartoon Universe are headed next.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="https://www.youtube.com/watch?v=B8GvZ-1EQts"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block font-display text-sm sm:text-base bg-white text-[#06184c] border-2 border-white rounded-[10px] shadow-[4px_4px_0_#022412] px-5 py-2.5 no-underline whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#e7fbf0] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#022412]"
                >
                  Watch on YouTube &rarr;
                </a>
                <a
                  href={YOUTUBE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block font-display text-sm sm:text-base bg-[#022412]/85 text-white border-2 border-white rounded-[10px] shadow-[4px_4px_0_#022412] px-5 py-2.5 no-underline whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#054d27] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#022412]"
                >
                  YouTube Channel (@ProjectWoRB)
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal direction="up" distance={20} delay={0.08}>
            <div className="w-full rounded-[18px] overflow-hidden border-[3px] border-white shadow-[8px_8px_0_#022412] bg-[#021f10]">
              <div className="relative w-full aspect-video">
                <iframe
                  src="https://www.youtube.com/embed/B8GvZ-1EQts?rel=0"
                  title="WoRBMas 2026: The Road Ahead for WoRB"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full border-0"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      {/* 3. Dossier Library & Interactive Dossier Reader */}
      <PageBand tone="deep">
        <div id="dossiers-hub" className="scroll-mt-24">
          <Reveal direction="up" distance={18}>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="text-[clamp(2rem,4.6vw,3.15rem)] text-[#06184c] text-balance mt-0 mb-2">
                  The Official Roadmap Dossiers
                </h2>
                <p className="text-[#1e356d] max-w-[64ch] m-0">
                  Select any dossier card to inspect its breakdown and slide deck below, or open the
                  fullscreen deck reader.
                </p>
              </div>
              <div className="font-display text-sm sm:text-base text-[#0a3ea8] tabular-nums whitespace-nowrap shrink-0">
                4 Dossiers · 68 Total Slides
              </div>
            </div>
          </Reveal>

          {/* 4-Card Dossier Index Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            {ROADMAP_DOSSIERS.map((dossier, idx) => {
              const isSelected = dossier.id === activeDossier.id;
              return (
                <Reveal
                  key={dossier.id}
                  direction={idx % 2 === 0 ? 'left' : 'right'}
                  distance={22}
                  delay={idx * 0.05}
                  className="h-full"
                >
                  <article
                    className={`h-full bg-white rounded-[18px] overflow-hidden flex flex-col justify-between border-2 transition-all duration-150 ${
                      isSelected
                        ? 'border-[#06184c] shadow-[7px_7px_0_#06184c] -translate-y-0.5'
                        : 'border-[#002e8b] shadow-[5px_5px_0_#002e8b] hover:-translate-y-0.5'
                    }`}
                  >
                    <div>
                      <div className="group relative w-full overflow-hidden border-b-2 border-[#06184c] bg-[#2b0859]">
                        <button
                          type="button"
                          onClick={() => openPdfViewer(dossier, 0)}
                          aria-label={`Open ${dossier.title} PDF slide deck`}
                          className="block w-full cursor-pointer p-0 text-left bg-transparent border-0"
                        >
                          <img
                            src={dossier.coverImage}
                            alt={dossier.coverAlt}
                            width={dossier.coverWidth}
                            height={dossier.coverHeight}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="block w-full aspect-[16/9] object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-[#020922]/0 group-hover:bg-[#020922]/15 transition-colors duration-150"
                          />
                        </button>
                        {dossier.atarySpot && (
                          <AtaryInfoDot x={dossier.atarySpot.x} y={dossier.atarySpot.y} size="sm" />
                        )}
                      </div>

                      <div className="p-5 sm:p-6 pb-4">
                        <div className="text-xs sm:text-[13px] tracking-[0.03em] text-[#0a3ea8] font-bold tabular-nums mb-1.5">
                          <span>{dossier.code}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{dossier.phaseLabel}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{dossier.pageCount} Slides</span>
                        </div>
                        <h3 className="text-[1.6rem] sm:text-[1.75rem] leading-tight text-[#06184c] text-balance mt-0 mb-2">
                          {dossier.title}
                        </h3>
                        <p className="text-[0.98rem] leading-[1.6] text-[#1e356d] m-0">
                          {dossier.summary}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-2 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          handleSelectDossier(dossier.id, {
                            scrollToReader: true,
                            mode: 'breakdown',
                          })
                        }
                        className={`font-display text-base border-2 rounded-[9px] px-4 py-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors duration-150 ${
                          isSelected
                            ? 'bg-[#002e8b] text-white border-[#06184c]'
                            : 'bg-[#eef3ff] text-[#002e8b] border-[#3868d6] hover:bg-[#002e8b] hover:text-white hover:border-[#06184c]'
                        }`}
                      >
                        {isSelected ? 'Selected Below' : 'Read Breakdown'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openPdfViewer(dossier, 0)}
                        className="font-display text-base bg-white text-[#06184c] border-2 border-[#06184c] rounded-[9px] px-4 py-2 cursor-pointer whitespace-nowrap shrink-0 hover:bg-[#dce6ff] transition-colors duration-150"
                      >
                        View PDF Slides ({dossier.pageCount})
                      </button>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          {/* Interactive Dossier Reader */}
          <div id="dossier-reader" className="scroll-mt-24">
            <Reveal direction="up" distance={16}>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
                <div
                  className="flex flex-wrap items-center gap-2.5"
                  role="tablist"
                  aria-label="Select roadmap dossier to inspect"
                >
                  {ROADMAP_DOSSIERS.map((dossier) => {
                    const isActive = dossier.id === activeDossier.id;
                    return (
                      <button
                        key={dossier.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleSelectDossier(dossier.id)}
                        className={`font-display text-sm sm:text-base border-2 rounded-[10px] px-4 py-2 cursor-pointer whitespace-nowrap shrink-0 transition-all duration-150 ${
                          isActive
                            ? 'bg-[#002e8b] text-white border-[#06184c] shadow-[3px_3px_0_#06184c]'
                            : 'bg-white text-[#06184c] border-[#3868d6] hover:bg-[#eef3ff] hover:border-[#002e8b]'
                        }`}
                      >
                        {dossier.code}: {dossier.phaseLabel}
                      </button>
                    );
                  })}
                </div>

                {/* Inline Mode Switch: Structured Breakdown vs Page-by-Page Slide Deck */}
                <div
                  className="inline-flex items-center gap-1 p-1 bg-[#dce6ff] border-2 border-[#3868d6] rounded-[11px] self-start lg:self-auto"
                  role="group"
                  aria-label="Dossier display mode"
                >
                  <button
                    type="button"
                    aria-pressed={readerMode === 'breakdown'}
                    onClick={() => setReaderMode('breakdown')}
                    className={`font-display text-sm sm:text-base px-3.5 py-1.5 rounded-[8px] border-0 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                      readerMode === 'breakdown'
                        ? 'bg-[#002e8b] text-white'
                        : 'bg-transparent text-[#06184c] hover:bg-white/60'
                    }`}
                  >
                    Breakdown View
                  </button>
                  <button
                    type="button"
                    aria-pressed={readerMode === 'slides'}
                    onClick={() => setReaderMode('slides')}
                    className={`font-display text-sm sm:text-base px-3.5 py-1.5 rounded-[8px] border-0 cursor-pointer whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                      readerMode === 'slides'
                        ? 'bg-[#002e8b] text-white'
                        : 'bg-transparent text-[#06184c] hover:bg-white/60'
                    }`}
                  >
                    PDF Slide Deck ({activeDossier.pageCount})
                  </button>
                </div>
              </div>
            </Reveal>

            <Panel variant="cobalt" className="p-6 sm:p-9 bg-white">
              {/* Reader Header */}
              <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-6 lg:gap-8 items-center pb-7 border-b border-[#3868d6]/25">
                <div>
                  <div className="text-xs sm:text-sm tracking-[0.03em] text-[#0a3ea8] font-bold tabular-nums mb-2">
                    <span>{activeDossier.code}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{activeDossier.phaseLabel}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{activeDossier.publishedLabel}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{activeDossier.pageCount} Slides</span>
                  </div>
                  <h3 className="text-[clamp(1.9rem,4vw,2.75rem)] leading-tight text-[#06184c] text-balance mt-0 mb-2.5">
                    {activeDossier.title}
                  </h3>
                  <p className="text-[1.03rem] sm:text-[1.1rem] leading-[1.65] text-[#1e356d] max-w-[60ch] mt-0 mb-5">
                    {activeDossier.subtitle}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openPdfViewer(activeDossier, inlineSlideIndex)}
                      className="font-display text-[1.08rem] bg-[#002e8b] text-white border-2 border-[#06184c] rounded-[10px] shadow-[3px_3px_0_#06184c] px-5 py-2 cursor-pointer whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#0a3ea8] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#06184c]"
                    >
                      Open Fullscreen PDF Deck
                    </button>
                    <a
                      href={activeDossier.pdfUrl}
                      download={activeDossier.pdfDownloadName}
                      className="inline-block font-display text-[1.05rem] bg-[#eef3ff] text-[#06184c] border-2 border-[#3868d6] rounded-[10px] px-4 py-2 no-underline whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#dce6ff] hover:border-[#002e8b]"
                    >
                      Download Original PDF
                    </a>
                  </div>
                </div>

                <div className="group relative w-full rounded-[14px] overflow-hidden border-2 border-[#06184c] shadow-[5px_5px_0_#002e8b] bg-[#2b0859]">
                  <button
                    type="button"
                    onClick={() => openPdfViewer(activeDossier, 0)}
                    aria-label={`Open ${activeDossier.title} PDF slide deck`}
                    className="block w-full cursor-pointer p-0 text-left bg-transparent border-0"
                  >
                    <img
                      src={activeDossier.coverImage}
                      alt={activeDossier.coverAlt}
                      width={activeDossier.coverWidth}
                      height={activeDossier.coverHeight}
                      referrerPolicy="no-referrer"
                      className="block w-full aspect-[16/9] object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  </button>
                  {activeDossier.atarySpot && (
                    <AtaryInfoDot
                      x={activeDossier.atarySpot.x}
                      y={activeDossier.atarySpot.y}
                      size="sm"
                    />
                  )}
                </div>
              </div>

              {readerMode === 'slides' ? (
                <div className="pt-7">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => stepInlineSlide(-1)}
                        className="font-display text-base bg-[#eef3ff] text-[#002e8b] border-2 border-[#3868d6] rounded-[9px] px-4 py-1.5 cursor-pointer whitespace-nowrap shrink-0 hover:bg-[#002e8b] hover:text-white hover:border-[#06184c] transition-colors"
                      >
                        &larr; Prev Slide
                      </button>
                      <button
                        type="button"
                        onClick={() => stepInlineSlide(1)}
                        className="font-display text-base bg-[#eef3ff] text-[#002e8b] border-2 border-[#3868d6] rounded-[9px] px-4 py-1.5 cursor-pointer whitespace-nowrap shrink-0 hover:bg-[#002e8b] hover:text-white hover:border-[#06184c] transition-colors"
                      >
                        Next Slide &rarr;
                      </button>
                    </div>

                    <div className="font-display text-base text-[#06184c] tabular-nums">
                      Page {inlineSlideIndex + 1} / {activeDossier.slides.length}
                    </div>
                  </div>

                  <div className="rounded-[14px] overflow-hidden border-2 border-[#06184c] bg-[#14042e] mb-4">
                    <img
                      src={activeDossier.slides[inlineSlideIndex]}
                      alt={`${activeDossier.title} — Slide ${inlineSlideIndex + 1} of ${activeDossier.slides.length}`}
                      referrerPolicy="no-referrer"
                      className="block w-full aspect-[16/9] object-contain bg-[#14042e]"
                    />
                  </div>

                  <div
                    className="flex items-center gap-2.5 overflow-x-auto pb-2"
                    aria-label="Slide thumbnails"
                  >
                    {activeDossier.slides.map((slideUrl, idx) => {
                      const isCurrentSlide = idx === inlineSlideIndex;
                      return (
                        <button
                          key={slideUrl}
                          type="button"
                          onClick={() => setInlineSlideIndex(idx)}
                          aria-label={`Go to slide ${idx + 1}`}
                          aria-current={isCurrentSlide ? 'true' : undefined}
                          className={`relative shrink-0 w-28 sm:w-32 rounded-[8px] overflow-hidden border-2 cursor-pointer p-0 transition-all ${
                            isCurrentSlide
                              ? 'border-[#002e8b] ring-2 ring-[#002e8b] opacity-100'
                              : 'border-[#3868d6]/40 opacity-75 hover:opacity-100 hover:border-[#002e8b]'
                          }`}
                        >
                          <img
                            src={slideUrl}
                            alt={`Thumbnail for slide ${idx + 1}`}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="block w-full aspect-[16/9] object-cover"
                          />
                          <span className="absolute bottom-1 right-1 bg-[#020922]/85 text-white text-[11px] font-bold px-1.5 py-0.5 rounded tabular-nums">
                            {idx + 1}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <>
                  {/* Highlighted Metrics / Principles Row when present */}
                  {activeDossier.metrics && activeDossier.metrics.length > 0 && (
                    <div className="py-6 border-b border-[#3868d6]/25">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {activeDossier.metrics.map((metric) => (
                          <div
                            key={metric.label}
                            className="bg-[#eef3ff]/75 border border-[#3868d6]/45 rounded-[12px] p-4"
                          >
                            <div className="text-xs tracking-[0.04em] text-[#0a3ea8] font-bold mb-1">
                              {metric.label}
                            </div>
                            <div className="font-display text-[1.45rem] leading-tight text-[#06184c] tabular-nums mb-1.5">
                              {metric.value}
                            </div>
                            <p className="text-sm leading-[1.55] text-[#1e356d] m-0">
                              {metric.detail}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Dossier Sections */}
                  <div className="py-7 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-7">
                    {activeDossier.sections.map((section) => (
                      <div key={section.heading}>
                        <h4 className="font-display text-[1.35rem] leading-snug text-[#06184c] mt-0 mb-2">
                          {section.heading}
                        </h4>
                        <p className="text-[0.98rem] leading-[1.65] text-[#1e356d] mt-0 mb-3">
                          {section.body}
                        </p>
                        {section.points && section.points.length > 0 && (
                          <PlainList items={section.points} />
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Phase Goals & Dossier Disclaimer */}
                  <div className="pt-6 border-t border-[#3868d6]/25 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-6 items-start">
                    <div>
                      <h4 className="font-display text-[1.3rem] text-[#06184c] mt-0 mb-3">
                        Key Objectives in This Dossier
                      </h4>
                      <PlainList items={activeDossier.keyGoals} />
                    </div>
                    <div className="bg-[#f4f7ff] border border-[#3868d6]/40 rounded-[12px] p-4 sm:p-5">
                      <div className="font-display text-base text-[#06184c] mb-1.5">
                        Dossier Notice &amp; Enquiries
                      </div>
                      <p className="text-sm leading-[1.6] text-[#1e356d] m-0">
                        {activeDossier.disclaimerNote}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </Panel>
          </div>
        </div>
      </PageBand>

      <WaveDivider from="deep" to="navy" variant={1} />

      {/* 3. Multi-Phase Progression Summary */}
      <PageBand tone="navy" isLast>
        <Reveal direction="up" distance={18}>
          <h2 className="text-[clamp(2rem,4.6vw,3.15rem)] text-[#06184c] text-balance mt-0 mb-2">
            How the Four Dossiers Connect
          </h2>
          <p className="text-[#1e356d] max-w-[66ch] mb-7">
            Together, these dossiers trace Project WoRB’s progression from a solo creative proof of
            concept to a community-backed organisation and long-term multimedia franchise.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <Reveal direction="up" distance={18} delay={0.04} className="h-full">
            <Panel variant="cobalt" className="h-full">
              <div className="text-xs font-bold tracking-[0.04em] text-[#0a3ea8] mb-1.5 tabular-nums">
                Stage 01 · Dossiers 01 &amp; 02
              </div>
              <h3 className="text-[1.4rem] text-[#06184c] mt-0 mb-2">Phase 1: Consolidation</h3>
              <p className="text-sm leading-[1.6] text-[#1e356d] m-0">
                Launch <em>The Product</em> &amp; <em>The Synworld Office</em>, execute Operation
                Brightstorm™, publish the WoRB Database, and spark grassroots outreach.
              </p>
            </Panel>
          </Reveal>

          <Reveal direction="up" distance={18} delay={0.08} className="h-full">
            <Panel variant="royal" className="h-full">
              <div className="text-xs font-bold tracking-[0.04em] text-[#0a3ea8] mb-1.5 tabular-nums">
                Stage 02 · Dossier 03
              </div>
              <h3 className="text-[1.4rem] text-[#06184c] mt-0 mb-2">Phase 1.5: Transition</h3>
              <p className="text-sm leading-[1.6] text-[#1e356d] m-0">
                Form the WoRB &amp; Fanbase Committees, launch Operation Homebrew™ and
                WoRBulletin™, and raise $20,000 AUD to seed the WoRB-HR Fund.
              </p>
            </Panel>
          </Reveal>

          <Reveal direction="up" distance={18} delay={0.12} className="h-full">
            <Panel variant="deep" className="h-full">
              <div className="text-xs font-bold tracking-[0.04em] text-[#0a3ea8] mb-1.5 tabular-nums">
                Stage 03 · Dossier 04 (Comprehensive)
              </div>
              <h3 className="text-[1.4rem] text-[#06184c] mt-0 mb-2">Phase 2: Production</h3>
              <p className="text-sm leading-[1.6] text-[#1e356d] m-0">
                The <em>Project WoRB Prospects</em> dossier has only comprehensively outlined Phase
                2—covering Pty Ltd structure, the $100,000 AUD budget, staffing, and Oz Comic Con.
              </p>
            </Panel>
          </Reveal>

          <Reveal direction="up" distance={18} delay={0.16} className="h-full">
            <Panel variant="cobalt" className="h-full">
              <div className="text-xs font-bold tracking-[0.04em] text-[#0a3ea8] mb-1.5 tabular-nums">
                Stage 04 · Dossier 04 (Brief Preview)
              </div>
              <h3 className="text-[1.4rem] text-[#06184c] mt-0 mb-2">
                Phases 3 &amp; 4: Expansion &amp; Legacy
              </h3>
              <p className="text-sm leading-[1.6] text-[#1e356d] m-0">
                Briefly previewed in the Prospects dossier ahead of dedicated expansion planning:
                animated screen milestones, paid governance, and long-term franchise legacy.
              </p>
            </Panel>
          </Reveal>
        </div>

        <Reveal direction="up" distance={16} delay={0.12}>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={getRoutePath('contact')}
              onClick={(e) => handleSpaClick(e, 'contact', onNavigate)}
              className="inline-block font-display text-[1.2rem] bg-[#002e8b] text-white border-[3px] border-[#06184c] rounded-[10px] shadow-[4px_4px_0_#06184c] px-5 py-2.5 no-underline whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#0a3ea8] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#06184c]"
            >
              Contact Project WoRB
            </a>
            <a
              href={getRoutePath('gallery')}
              onClick={(e) => handleSpaClick(e, 'gallery', onNavigate)}
              className="inline-block font-display text-[1.15rem] bg-white text-[#06184c] border-[3px] border-[#002e8b] rounded-[10px] shadow-[4px_4px_0_#06184c] px-5 py-2.5 no-underline whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#eef3ff] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#06184c]"
            >
              Browse WoRB Gallery
            </a>
          </div>
        </Reveal>
      </PageBand>

      {/* Interactive PDF Slide Deck Modal */}
      <AnimatePresence>
        {pdfModal && (
          <motion.div
            key={pdfModal.dossier.id}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pdf-dossier-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: MODAL_EASE }}
            className="fixed inset-0 z-50 bg-[#020922]/88 backdrop-blur-sm p-3 sm:p-5 flex items-center justify-center overflow-y-auto [perspective:1400px]"
            onClick={() => setPdfModal(null)}
          >
            <motion.div
              {...getModalCardMotion(prefersReducedMotion)}
              className="w-full max-w-[1060px] bg-white text-[#06184c] border-[3px] border-[#06184c] rounded-[20px] shadow-[10px_10px_0_#002e8b] overflow-hidden my-auto will-change-transform [transform-style:preserve-3d]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-3.5 border-b-2 border-[#06184c] bg-[#eef3ff] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs tracking-[0.03em] text-[#0a3ea8] font-bold tabular-nums">
                    {pdfModal.dossier.code} · {pdfModal.dossier.phaseLabel} · Slide{' '}
                    {pdfModal.pageIndex + 1} / {pdfModal.dossier.slides.length}
                  </div>
                  <h3
                    id="pdf-dossier-modal-title"
                    className="font-display text-xl sm:text-2xl text-[#06184c] m-0"
                  >
                    {pdfModal.dossier.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2.5">
                  <a
                    href={pdfModal.dossier.pdfUrl}
                    download={pdfModal.dossier.pdfDownloadName}
                    className="font-display text-sm sm:text-base bg-[#002e8b] text-white border-2 border-[#06184c] rounded-[8px] px-4 py-1.5 no-underline whitespace-nowrap shrink-0 shadow-[2px_2px_0_#06184c] hover:bg-[#0a3ea8] transition-colors"
                  >
                    Download PDF
                  </a>
                  <button
                    type="button"
                    onClick={() => setPdfModal(null)}
                    aria-label="Close PDF dossier viewer"
                    className="font-display text-sm sm:text-base bg-white text-[#06184c] border-2 border-[#06184c] rounded-[8px] px-3.5 py-1.5 cursor-pointer whitespace-nowrap shrink-0 shadow-[2px_2px_0_#06184c] hover:bg-[#dce6ff] transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>

              <div className="relative bg-[#14042e] border-b-2 border-[#06184c] flex items-center justify-center">
                <img
                  src={pdfModal.dossier.slides[pdfModal.pageIndex]}
                  alt={`${pdfModal.dossier.title} — Page ${pdfModal.pageIndex + 1} of ${pdfModal.dossier.slides.length}`}
                  referrerPolicy="no-referrer"
                  className="block w-full max-h-[66svh] aspect-[16/9] object-contain"
                />
              </div>

              <div className="px-5 py-3 bg-white border-b border-[#3868d6]/25 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => stepModalSlide(-1)}
                    className="font-display text-base bg-[#eef3ff] text-[#002e8b] border-2 border-[#3868d6] rounded-[9px] px-4 py-1.5 cursor-pointer whitespace-nowrap shrink-0 hover:bg-[#002e8b] hover:text-white hover:border-[#06184c] transition-colors"
                  >
                    &larr; Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => stepModalSlide(1)}
                    className="font-display text-base bg-[#eef3ff] text-[#002e8b] border-2 border-[#3868d6] rounded-[9px] px-4 py-1.5 cursor-pointer whitespace-nowrap shrink-0 hover:bg-[#002e8b] hover:text-white hover:border-[#06184c] transition-colors"
                  >
                    Next &rarr;
                  </button>
                </div>

                <span className="font-display text-sm sm:text-base text-[#0a3ea8] tabular-nums">
                  Slide {pdfModal.pageIndex + 1} / {pdfModal.dossier.slides.length}
                </span>
              </div>

              <div
                className="px-5 py-3 bg-[#f4f7ff] flex items-center gap-2.5 overflow-x-auto"
                aria-label="Dossier page selector"
              >
                {pdfModal.dossier.slides.map((slideUrl, idx) => {
                  const isCurrent = idx === pdfModal.pageIndex;
                  return (
                    <button
                      key={slideUrl}
                      type="button"
                      onClick={() =>
                        setPdfModal((prev) => (prev ? { ...prev, pageIndex: idx } : prev))
                      }
                      aria-label={`View page ${idx + 1}`}
                      aria-current={isCurrent ? 'true' : undefined}
                      className={`relative shrink-0 w-24 sm:w-28 rounded-[8px] overflow-hidden border-2 cursor-pointer p-0 transition-all ${
                        isCurrent
                          ? 'border-[#002e8b] ring-2 ring-[#002e8b] opacity-100'
                          : 'border-[#3868d6]/40 opacity-70 hover:opacity-100 hover:border-[#002e8b]'
                      }`}
                    >
                      <img
                        src={slideUrl}
                        alt={`Page ${idx + 1} thumbnail`}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="block w-full aspect-[16/9] object-cover"
                      />
                      <span className="absolute bottom-1 right-1 bg-[#020922]/85 text-white text-[11px] font-bold px-1.5 py-0.5 rounded tabular-nums">
                        {idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
