import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Maximize2,
  Minimize2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { getModalCardMotion } from './CardMotion';

export type EbookViewMode = 'spread' | 'single';
export type EbookOrientation = 'portrait' | 'landscape';

export interface EbookReaderData {
  id: string;
  title: string;
  subtitle?: string;
  code?: string;
  slides: string[];
  pdfUrl: string;
  pdfDownloadName: string;
  orientation: EbookOrientation;
  coverSolo?: boolean;
  contentWarning?: string;
  pageAltPrefix?: string;
  layoutMode?: 'ebook' | 'slideshow';
}

export function buildEbookSpreads(pageCount: number, coverSolo = true): number[][] {
  if (pageCount <= 0) return [];
  if (pageCount === 1) return [[0]];

  const spreads: number[][] = [];
  let cursor = 0;

  if (coverSolo) {
    spreads.push([0]);
    cursor = 1;
  }

  while (cursor < pageCount) {
    if (cursor + 1 < pageCount) {
      spreads.push([cursor, cursor + 1]);
      cursor += 2;
    } else {
      spreads.push([cursor]);
      cursor += 1;
    }
  }

  return spreads;
}

export function findSpreadIndexForPage(spreads: number[][], pageIndex: number): number {
  const clamped = Math.max(0, pageIndex);
  const found = spreads.findIndex((spread) => spread.includes(clamped));
  return found >= 0 ? found : 0;
}

export function formatSpreadLabel(spread: number[], totalPages: number): string {
  if (spread.length === 0) return `0 / ${totalPages}`;
  if (spread.length === 1) {
    const pageNum = spread[0] + 1;
    if (pageNum === 1) return `Cover · 1 / ${totalPages}`;
    if (pageNum === totalPages && totalPages > 1) return `Back · ${pageNum} / ${totalPages}`;
    return `Page ${pageNum} / ${totalPages}`;
  }
  const first = spread[0] + 1;
  const last = spread[spread.length - 1] + 1;
  return `Pages ${first}–${last} / ${totalPages}`;
}

function getDefaultViewMode(): EbookViewMode {
  if (typeof window === 'undefined') return 'spread';
  return window.matchMedia('(min-width: 768px)').matches ? 'spread' : 'single';
}

const MODAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const PAGE_TURN_EASE: [number, number, number, number] = [0.25, 0.9, 0.3, 1];

interface EbookReaderSurfaceProps {
  book: EbookReaderData;
  initialPage?: number;
  variant?: 'inline' | 'modal';
  onPageChange?: (pageIndex: number) => void;
  onOpenFullscreen?: (pageIndex: number) => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onClose?: () => void;
  allowKeyboardGlobal?: boolean;
}

export function EbookReaderSurface({
  book,
  initialPage = 0,
  variant = 'inline',
  onPageChange,
  onOpenFullscreen,
  isFullscreen = false,
  onToggleFullscreen,
  onClose,
  allowKeyboardGlobal = false,
}: EbookReaderSurfaceProps) {
  const prefersReducedMotion = useReducedMotion();
  const isSlideshow = book.layoutMode === 'slideshow';
  const [viewMode, setViewMode] = useState<EbookViewMode>(() =>
    isSlideshow ? 'single' : getDefaultViewMode()
  );
  const [activePage, setActivePage] = useState<number>(() =>
    Math.min(Math.max(0, initialPage), Math.max(0, book.slides.length - 1))
  );
  const [turnDirection, setTurnDirection] = useState<-1 | 1>(1);
  const [isZoomed, setIsZoomed] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const thumbStripRef = useRef<HTMLDivElement | null>(null);
  const thumbButtonRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const hasMountedRef = useRef(false);

  const totalPages = book.slides.length;
  const coverSolo = book.coverSolo ?? true;
  const effectiveViewMode: EbookViewMode = isSlideshow ? 'single' : viewMode;

  const spreads = useMemo(() => {
    if (effectiveViewMode === 'single') {
      return Array.from({ length: totalPages }, (_, idx) => [idx]);
    }
    return buildEbookSpreads(totalPages, coverSolo);
  }, [effectiveViewMode, totalPages, coverSolo]);

  // Reset active page when switching to a different book
  useEffect(() => {
    const safeInitial = Math.min(Math.max(0, initialPage), Math.max(0, book.slides.length - 1));
    setActivePage(safeInitial);
    setIsZoomed(false);
    hasMountedRef.current = false;
  }, [book.id, initialPage, book.slides.length]);

  const activeSpreadIndex = findSpreadIndexForPage(spreads, activePage);
  const activeSpread = spreads[activeSpreadIndex] ?? [0];
  const isTwoPageSpread = !isSlideshow && effectiveViewMode === 'spread' && activeSpread.length === 2;
  const canGoPrev = activeSpreadIndex > 0;
  const canGoNext = activeSpreadIndex < spreads.length - 1;
  const spreadLabel = isSlideshow
    ? `Slide ${activeSpread[0] + 1} / ${totalPages}`
    : formatSpreadLabel(activeSpread, totalPages);

  function goToSpread(nextSpreadIdx: number, directionHint?: -1 | 1) {
    if (spreads.length === 0) return;
    const bounded = Math.max(0, Math.min(spreads.length - 1, nextSpreadIdx));
    if (bounded === activeSpreadIndex) return;
    setTurnDirection(directionHint ?? (bounded > activeSpreadIndex ? 1 : -1));
    const targetPage = spreads[bounded][0];
    setActivePage(targetPage);
    onPageChange?.(targetPage);
    if (stageRef.current) {
      stageRef.current.scrollTop = 0;
      stageRef.current.scrollLeft = 0;
    }
  }

  function stepSpread(delta: -1 | 1) {
    const nextIdx = activeSpreadIndex + delta;
    if (nextIdx < 0 || nextIdx >= spreads.length) return;
    goToSpread(nextIdx, delta);
  }

  function jumpToPage(pageIdx: number) {
    const safePage = Math.min(Math.max(0, pageIdx), Math.max(0, totalPages - 1));
    const targetSpread = findSpreadIndexForPage(spreads, safePage);
    setTurnDirection(safePage >= activePage ? 1 : -1);
    setActivePage(safePage);
    onPageChange?.(safePage);
    if (stageRef.current) {
      stageRef.current.scrollTop = 0;
      stageRef.current.scrollLeft = 0;
    }
    if (targetSpread !== activeSpreadIndex && isZoomed) {
      setIsZoomed(false);
    }
  }

  // Preload adjacent spread images so flipping feels instantaneous
  useEffect(() => {
    const neighbors = [
      ...(spreads[activeSpreadIndex - 1] ?? []),
      ...(spreads[activeSpreadIndex + 1] ?? []),
    ];
    neighbors.forEach((idx) => {
      const url = book.slides[idx];
      if (!url) return;
      const img = new Image();
      img.src = url;
    });
  }, [activeSpreadIndex, spreads, book.slides]);

  // Keep active thumbnail visible horizontally inside strip without scrolling the outer page
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    const strip = thumbStripRef.current;
    const anchorBtn = thumbButtonRefs.current[activeSpread[0]];
    if (!strip || !anchorBtn) return;

    const targetLeft =
      anchorBtn.offsetLeft - strip.clientWidth / 2 + anchorBtn.offsetWidth / 2;
    strip.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [activeSpreadIndex, activeSpread, prefersReducedMotion]);

  // Keyboard navigation when modal is open
  useEffect(() => {
    if (!allowKeyboardGlobal) return;
    function handleKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape') {
        if (document.fullscreenElement) return;
        onClose?.();
      } else if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        stepSpread(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        stepSpread(-1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToSpread(0, -1);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToSpread(spreads.length - 1, 1);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  function handleInlineKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (allowKeyboardGlobal) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepSpread(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepSpread(-1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToSpread(0, -1);
    } else if (e.key === 'End') {
      e.preventDefault();
      goToSpread(spreads.length - 1, 1);
    }
  }

  function handleStageClick(e: React.MouseEvent<HTMLDivElement>) {
    if (isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relX = (e.clientX - rect.left) / rect.width;
    if (relX < 0.36 && canGoPrev) {
      stepSpread(-1);
    } else if (relX > 0.64 && canGoNext) {
      stepSpread(1);
    }
  }

  const pageAltPrefix = book.pageAltPrefix ?? book.title;
  const isPortrait = book.orientation === 'portrait';
  const stageMaxHeightClass =
    variant === 'modal'
      ? isFullscreen
        ? 'h-[calc(100svh-188px)] min-h-[300px]'
        : 'max-h-[70svh] min-h-[300px] sm:min-h-[380px]'
      : isPortrait
        ? 'max-h-[68svh] min-h-[320px] sm:min-h-[420px]'
        : 'max-h-[62svh] min-h-[220px] sm:min-h-[300px]';

  const imgMaxHeightClass =
    variant === 'modal'
      ? isFullscreen
        ? 'max-h-[calc(100svh-218px)]'
        : 'max-h-[66svh]'
      : isPortrait
        ? 'max-h-[64svh]'
        : 'max-h-[58svh]';

  const bookPageAspect = isPortrait ? 'aspect-[1191/1685]' : 'aspect-[16/9]';
  const thumbAspect = isPortrait ? 'aspect-[1191/1685] w-14 sm:w-16' : 'aspect-[16/9] w-24 sm:w-28';
  const spreadMotionKey = `${book.id}-${effectiveViewMode}-${activeSpread.join('-')}`;

  return (
    <div
      className={`flex flex-col ${variant === 'modal' ? 'w-full h-full' : 'w-full'}`}
      onKeyDown={handleInlineKeyDown}
      tabIndex={variant === 'inline' ? 0 : undefined}
      role={variant === 'inline' ? 'region' : undefined}
      aria-label={
        variant === 'inline'
          ? `${book.title} ${isSlideshow ? 'slide deck' : 'two-page ebook reader'}`
          : undefined
      }
    >
      {/* Top Toolbar */}
      <div className="px-4 sm:px-5 py-3 border-b-2 border-[#06184c] bg-[#eef3ff] flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs tracking-[0.03em] text-[#0a3ea8] font-bold tabular-nums">
            {book.code ? `${book.code} · ` : ''}
            {isSlideshow
              ? 'Slide Deck'
              : effectiveViewMode === 'spread'
                ? 'Two-Page Ebook'
                : 'Single Page'}
            <span aria-hidden="true"> · </span>
            {spreadLabel}
          </div>
          {variant === 'modal' ? (
            <h3
              id="ebook-reader-modal-title"
              className="font-display text-lg sm:text-2xl text-[#06184c] m-0 leading-tight truncate"
            >
              {book.title}
            </h3>
          ) : (
            book.subtitle && (
              <div className="text-sm text-[#1e356d] truncate">{book.subtitle}</div>
            )
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Two-Page / Single Toggle (ebook mode only) */}
          {!isSlideshow && (
            <div
              className="inline-flex items-center p-0.5 bg-[#dce6ff] border-2 border-[#3868d6] rounded-[9px]"
              role="group"
              aria-label="Page layout mode"
            >
              <button
                type="button"
                onClick={() => {
                  setViewMode('spread');
                  setIsZoomed(false);
                }}
                aria-pressed={effectiveViewMode === 'spread'}
                className={`inline-flex items-center gap-1.5 font-display text-xs sm:text-sm px-2.5 sm:px-3 py-1 rounded-[7px] border-0 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  effectiveViewMode === 'spread'
                    ? 'bg-[#002e8b] text-white'
                    : 'bg-transparent text-[#06184c] hover:bg-white/70'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Two-Page</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode('single');
                  setIsZoomed(false);
                }}
                aria-pressed={effectiveViewMode === 'single'}
                className={`inline-flex items-center gap-1.5 font-display text-xs sm:text-sm px-2.5 sm:px-3 py-1 rounded-[7px] border-0 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  effectiveViewMode === 'single'
                    ? 'bg-[#002e8b] text-white'
                    : 'bg-transparent text-[#06184c] hover:bg-white/70'
                }`}
              >
                <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Single</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsZoomed((prev) => !prev)}
            aria-pressed={isZoomed}
            aria-label={isZoomed ? 'Reset zoom to fit screen' : 'Zoom in to 150 percent'}
            className="inline-flex items-center gap-1.5 font-display text-xs sm:text-sm bg-white text-[#06184c] border-2 border-[#3868d6] rounded-[8px] px-2.5 sm:px-3 py-1.5 cursor-pointer whitespace-nowrap shrink-0 hover:bg-[#dce6ff] hover:border-[#002e8b] transition-colors"
          >
            {isZoomed ? (
              <ZoomOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <ZoomIn className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{isZoomed ? 'Fit' : 'Zoom'}</span>
          </button>

          {variant === 'inline' && onOpenFullscreen && (
            <button
              type="button"
              onClick={() => onOpenFullscreen(activePage)}
              className="inline-flex items-center gap-1.5 font-display text-xs sm:text-sm bg-[#002e8b] text-white border-2 border-[#06184c] rounded-[8px] px-3 py-1.5 cursor-pointer whitespace-nowrap shrink-0 shadow-[2px_2px_0_#06184c] hover:bg-[#0a3ea8] transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Fullscreen</span>
            </button>
          )}

          {variant === 'modal' && onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              className="inline-flex items-center gap-1.5 font-display text-xs sm:text-sm bg-white text-[#06184c] border-2 border-[#3868d6] rounded-[8px] px-2.5 sm:px-3 py-1.5 cursor-pointer whitespace-nowrap shrink-0 hover:bg-[#dce6ff] hover:border-[#002e8b] transition-colors"
            >
              {isFullscreen ? (
                <Minimize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{isFullscreen ? 'Exit Full' : 'Fullscreen'}</span>
            </button>
          )}

          <a
            href={book.pdfUrl}
            download={book.pdfDownloadName}
            className="inline-flex items-center gap-1.5 font-display text-xs sm:text-sm bg-[#002e8b] text-white border-2 border-[#06184c] rounded-[8px] px-3 py-1.5 no-underline whitespace-nowrap shrink-0 shadow-[2px_2px_0_#06184c] hover:bg-[#0a3ea8] transition-colors"
          >
            <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>PDF</span>
          </a>

          {variant === 'modal' && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${book.title} reader`}
              className="inline-flex items-center gap-1 font-display text-xs sm:text-sm bg-white text-[#06184c] border-2 border-[#06184c] rounded-[8px] px-3 py-1.5 cursor-pointer whitespace-nowrap shrink-0 shadow-[2px_2px_0_#06184c] hover:bg-[#dce6ff] transition-colors"
            >
              <X className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Close</span>
            </button>
          )}
        </div>
      </div>

      {/* Optional Content Warning Notice */}
      {book.contentWarning && (
        <div className="px-4 sm:px-5 py-2 bg-[#231507] border-b border-[#f59e0b]/40 text-[#fde68a] text-xs sm:text-sm flex items-start sm:items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0 text-[#fbbf24]" aria-hidden="true" />
          <p className="m-0 leading-snug">{book.contentWarning}</p>
        </div>
      )}

      {/* Open-Book Reading Stage */}
      <div
        ref={stageRef}
        onClick={handleStageClick}
        className={`relative bg-[#070d24] bg-[radial-gradient(ellipse_at_center,#132152_0%,#050918_100%)] border-b-2 border-[#06184c] ${stageMaxHeightClass} overflow-auto flex ${
          isZoomed ? 'items-start justify-start p-4 sm:p-6' : 'items-center justify-center p-3 sm:p-5'
        } ${!isZoomed && (canGoPrev || canGoNext) ? 'cursor-pointer select-none' : ''}`}
      >
        {/* Left/Right Floating Page Turn Arrows */}
        {!isZoomed && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stepSpread(-1);
              }}
              disabled={!canGoPrev}
              aria-label={isSlideshow ? 'Previous slide' : 'Previous spread'}
              className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 items-center justify-center w-10 h-10 rounded-full bg-[#041138]/85 text-white border-2 border-white/75 cursor-pointer shadow-[0_4px_14px_rgba(0,0,0,0.45)] transition-all hover:bg-[#0a3ea8] disabled:opacity-25 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stepSpread(1);
              }}
              disabled={!canGoNext}
              aria-label={isSlideshow ? 'Next slide' : 'Next spread'}
              className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 items-center justify-center w-10 h-10 rounded-full bg-[#041138]/85 text-white border-2 border-white/75 cursor-pointer shadow-[0_4px_14px_rgba(0,0,0,0.45)] transition-all hover:bg-[#0a3ea8] disabled:opacity-25 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </>
        )}

        <div
          className={`flex items-center justify-center [perspective:1800px] ${
            isZoomed
              ? isTwoPageSpread
                ? isPortrait
                  ? 'w-[1380px] max-w-none shrink-0'
                  : 'w-[2100px] max-w-none shrink-0'
                : isPortrait
                  ? 'w-[860px] max-w-none shrink-0'
                  : 'w-[1380px] max-w-none shrink-0'
              : 'w-full max-w-full'
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={spreadMotionKey}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : isSlideshow
                    ? { opacity: 0.2, x: turnDirection * 24 }
                    : {
                        opacity: 0.2,
                        x: turnDirection * 22,
                        rotateY: turnDirection * -3.5,
                      }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : isSlideshow
                    ? { opacity: 1, x: 0 }
                    : { opacity: 1, x: 0, rotateY: 0 }
              }
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : isSlideshow
                    ? { opacity: 0.2, x: turnDirection * -24 }
                    : {
                        opacity: 0.2,
                        x: turnDirection * -22,
                        rotateY: turnDirection * 3.5,
                      }
              }
              transition={{ duration: prefersReducedMotion ? 0.08 : 0.22, ease: PAGE_TURN_EASE }}
              className={`relative will-change-transform [transform-style:preserve-3d] ${
                isTwoPageSpread
                  ? 'inline-grid grid-cols-2 rounded-[6px] shadow-[0_18px_46px_rgba(0,0,0,0.62)] ring-1 ring-white/20 overflow-hidden bg-black'
                  : 'inline-block rounded-[6px] shadow-[0_18px_46px_rgba(0,0,0,0.62)] ring-1 ring-white/20 overflow-hidden bg-black'
              }`}
            >
              {activeSpread.map((pageIdx, sideIdx) => {
                const isLeft = isTwoPageSpread && sideIdx === 0;
                const isRight = isTwoPageSpread && sideIdx === 1;
                return (
                  <div key={pageIdx} className="relative bg-black flex items-center justify-center">
                    <img
                      src={book.slides[pageIdx]}
                      alt={`${pageAltPrefix} — ${isSlideshow ? 'Slide' : 'Page'} ${pageIdx + 1} of ${totalPages}`}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className={`block ${bookPageAspect} object-contain bg-black ${
                        isZoomed
                          ? 'w-full h-auto'
                          : isTwoPageSpread
                            ? `${imgMaxHeightClass} w-auto max-w-full`
                            : `${imgMaxHeightClass} w-auto max-w-full`
                      }`}
                    />
                    {/* Subtle realistic center spine shadow between facing pages */}
                    {isLeft && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-[linear-gradient(to_left,rgba(0,0,0,0.38)_0%,rgba(0,0,0,0.12)_45%,transparent_100%)]"
                      />
                    )}
                    {isRight && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-[linear-gradient(to_right,rgba(0,0,0,0.38)_0%,rgba(0,0,0,0.12)_45%,transparent_100%)]"
                      />
                    )}
                  </div>
                );
              })}

              {/* Fine spine crease line */}
              {isTwoPageSpread && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[1px] bg-white/15"
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Spread Controls Bar */}
      <div className="px-4 sm:px-5 py-2.5 bg-white border-b border-[#3868d6]/25 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => stepSpread(-1)}
            disabled={!canGoPrev}
            className="inline-flex items-center gap-1 font-display text-sm sm:text-base bg-[#eef3ff] text-[#002e8b] border-2 border-[#3868d6] rounded-[9px] px-3.5 py-1.5 cursor-pointer whitespace-nowrap shrink-0 hover:bg-[#002e8b] hover:text-white hover:border-[#06184c] transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#eef3ff] disabled:hover:text-[#002e8b] disabled:hover:border-[#3868d6]"
          >
            <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Prev</span>
          </button>
          <button
            type="button"
            onClick={() => stepSpread(1)}
            disabled={!canGoNext}
            className="inline-flex items-center gap-1 font-display text-sm sm:text-base bg-[#eef3ff] text-[#002e8b] border-2 border-[#3868d6] rounded-[9px] px-3.5 py-1.5 cursor-pointer whitespace-nowrap shrink-0 hover:bg-[#002e8b] hover:text-white hover:border-[#06184c] transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#eef3ff] disabled:hover:text-[#002e8b] disabled:hover:border-[#3868d6]"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-3 text-sm sm:text-base">
          <span className="hidden md:inline text-xs text-[#1e356d]">
            {isZoomed
              ? 'Scroll to inspect · Click Fit to reset'
              : isSlideshow
                ? 'Click slide edges or use arrow keys'
                : 'Click page edges or use arrow keys'}
          </span>
          <span className="font-display text-[#06184c] tabular-nums whitespace-nowrap">
            {spreadLabel}
          </span>
        </div>
      </div>

      {/* Spread-Synced Thumbnail Scrubber */}
      <div
        ref={thumbStripRef}
        className="px-4 sm:px-5 py-2.5 bg-[#f4f7ff] flex items-center gap-2 overflow-x-auto"
        aria-label={isSlideshow ? 'Slide thumbnails' : 'Page thumbnails'}
      >
        {book.slides.map((slideUrl, idx) => {
          const isInCurrentSpread = activeSpread.includes(idx);
          return (
            <button
              key={slideUrl}
              ref={(el) => {
                thumbButtonRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => jumpToPage(idx)}
              aria-label={`Jump to ${isSlideshow ? 'slide' : 'page'} ${idx + 1}`}
              aria-current={isInCurrentSpread ? 'true' : undefined}
              className={`relative shrink-0 ${thumbAspect} rounded-[7px] overflow-hidden border-2 cursor-pointer p-0 bg-[#070d24] transition-all ${
                isInCurrentSpread
                  ? 'border-[#002e8b] ring-2 ring-[#002e8b] opacity-100 scale-[1.03]'
                  : 'border-[#3868d6]/35 opacity-70 hover:opacity-100 hover:border-[#002e8b]'
              }`}
            >
              <img
                src={slideUrl}
                alt={`Thumbnail ${isSlideshow ? 'slide' : 'page'} ${idx + 1}`}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="block w-full h-full object-cover"
              />
              <span className="absolute bottom-0.5 right-0.5 bg-[#020922]/85 text-white text-[10px] font-bold px-1 py-0.25 rounded tabular-nums">
                {idx + 1}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface EbookReaderModalProps {
  book: EbookReaderData;
  initialPage?: number;
  onClose: () => void;
}

export function EbookReaderModal({ book, initialPage = 0, onClose }: EbookReaderModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    function handleFsChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  function toggleFullscreen() {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (typeof el.requestFullscreen === 'function') {
      el.requestFullscreen().catch(() => {});
    }
  }

  function handleClose() {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    onClose();
  }

  return (
    <motion.div
      key={book.id}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ebook-reader-modal-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: MODAL_EASE }}
      className="fixed inset-0 z-50 bg-[#020922]/90 backdrop-blur-sm p-2 sm:p-4 flex items-center justify-center overflow-y-auto [perspective:1400px]"
      onClick={handleClose}
    >
      <motion.div
        ref={containerRef}
        {...getModalCardMotion(prefersReducedMotion)}
        className={`w-full bg-white text-[#06184c] overflow-hidden my-auto will-change-transform [transform-style:preserve-3d] ${
          isFullscreen
            ? 'max-w-none h-screen rounded-none border-0 shadow-none'
            : book.orientation === 'landscape'
              ? 'max-w-[1380px] border-[3px] border-[#06184c] rounded-[18px] shadow-[10px_10px_0_#002e8b]'
              : 'max-w-[1220px] border-[3px] border-[#06184c] rounded-[18px] shadow-[10px_10px_0_#002e8b]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <EbookReaderSurface
          book={book}
          initialPage={initialPage}
          variant="modal"
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
          onClose={handleClose}
          allowKeyboardGlobal
        />
      </motion.div>
    </motion.div>
  );
}
