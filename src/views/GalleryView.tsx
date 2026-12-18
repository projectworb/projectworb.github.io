import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { AtaryInfoDot } from '../components/AtaryProfile';
import { Panel } from '../components/Panel';
import { Reveal } from '../components/Reveal';
import { PageBand, WaveDivider } from '../components/SectionDivider';
import {
  DEVIANTART_URL,
  DISCORD_INVITE_URL,
  GalleryItem,
  getDetectedCharactersLabel,
  getRoutePath,
  handleSpaClick,
  RouteId,
  WORB_GALLERY_ITEMS,
} from '../data/worbData';

interface GalleryViewProps {
  onNavigate: (route: RouteId) => void;
}

const GALLERY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function GalleryView({ onNavigate }: GalleryViewProps) {
  const [inspectedItem, setInspectedItem] = useState<GalleryItem | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const heroContentY = useTransform(scrollYProgress, [0, 1], [0, 36]);

  const inspectedIndex = inspectedItem
    ? WORB_GALLERY_ITEMS.findIndex((item) => item.id === inspectedItem.id)
    : -1;

  function stepInspected(direction: -1 | 1) {
    if (WORB_GALLERY_ITEMS.length === 0 || inspectedIndex === -1) return;
    const nextIndex =
      (inspectedIndex + direction + WORB_GALLERY_ITEMS.length) % WORB_GALLERY_ITEMS.length;
    setInspectedItem(WORB_GALLERY_ITEMS[nextIndex]);
  }

  useEffect(() => {
    const preRenderedJsonLd = document.getElementById('worb-page-jsonld');
    if (preRenderedJsonLd?.textContent?.includes('"ImageGallery"')) {
      return;
    }

    const schemaScriptId = 'worb-gallery-jsonld';
    const existing = document.getElementById(schemaScriptId);
    if (existing) existing.remove();

    const origin = 'https://projectworb.com';
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'WoRB Gallery — Project WoRB',
      url: `${origin}/gallery`,
      description:
        'Official artwork, character sheets, concept sketches, and illustrations from the World of Rohan Baldua Cartoon Universe (WoRB-CU).',
      isPartOf: {
        '@type': 'WebSite',
        name: 'Project WoRB',
        url: origin,
      },
      mainEntity: {
        '@type': 'ImageGallery',
        name: 'WoRB Gallery',
        description:
          `Curated collection of ${WORB_GALLERY_ITEMS.length} official illustrations, character designs, and world-building artworks from Project WoRB.`,
        url: `${origin}/gallery`,
        associatedMedia: WORB_GALLERY_ITEMS.map((item, idx) => ({
          '@context': 'https://schema.org/',
          '@type': 'ImageObject',
          position: idx + 1,
          name: item.title ?? `WoRB Artwork #${idx + 1}`,
          caption: item.alt,
          description: item.alt,
          contentUrl: `${origin}${item.src}`,
          url: `${origin}${item.src}`,
          width: item.width,
          height: item.height,
          license: `${origin}/license`,
          acquireLicensePage: `${origin}/contact/`,
          creditText: 'Project WoRB',
          copyrightNotice: '© 2026 Project WoRB. All Rights Reserved',
          creator: {
            '@type': 'Person',
            name: item.creator ?? 'Rohan Baldua',
          },
          ...(item.date ? { datePublished: item.date } : {}),
        })),
      },
    };

    const script = document.createElement('script');
    script.id = schemaScriptId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);

    return () => {
      document.getElementById(schemaScriptId)?.remove();
    };
  }, []);

  useEffect(() => {
    if (!inspectedItem) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setInspectedItem(null);
      } else if (e.key === 'ArrowRight') {
        stepInspected(1);
      } else if (e.key === 'ArrowLeft') {
        stepInspected(-1);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inspectedItem, inspectedIndex]);

  return (
    <section className="worb-view-enter" aria-labelledby="gallery-title">
      {/* 1. WoRB Gallery Hero */}
      <div
        ref={heroRef}
        className="relative w-full overflow-hidden bg-black text-white border-b-2 border-white"
      >
        <motion.div
          aria-hidden="true"
          style={prefersReducedMotion ? undefined : { y: heroBgY }}
          className={`pointer-events-none absolute ${
            prefersReducedMotion ? 'inset-0' : '-top-[150px] inset-x-0 bottom-0'
          } bg-[url('/assets/aistudio/Untitled_-_25_January_2026_22.37_dc296c26.jpg')] bg-cover bg-center will-change-transform`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.78)_0%,rgba(0,0,0,0.58)_65%,rgba(0,0,0,0.46)_100%)]"
        />
        <motion.div
          style={prefersReducedMotion ? undefined : { y: heroContentY }}
          className="relative z-[1] max-w-[1140px] mx-auto px-5 pt-28 pb-16 sm:pt-36 sm:pb-24 flex flex-col items-center text-center"
        >
          <Reveal direction="up" distance={18} mode="mount">
            <p className="text-xs sm:text-sm tracking-[0.04em] text-neutral-200 font-bold mt-0 mb-3 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
              Official Visual Archive · WoRB Cartoon Universe
            </p>
            <h1
              id="gallery-title"
              className="text-[clamp(2.75rem,6vw,4.85rem)] leading-[1.03] text-white text-balance mt-0 mb-5 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]"
            >
              WoRB Gallery
            </h1>
          </Reveal>
          <Reveal direction="up" distance={18} delay={0.08} mode="mount">
            <p className="italic text-[1.05rem] sm:text-[1.16rem] leading-[1.7] text-neutral-100 max-w-[66ch] mx-auto mt-0 mb-7 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              Every world is built from stories, and every story leaves its mark. The WoRB Gallery
              invites you to explore the people, places, cultures, and wonders that define this
              universe. Wander through distant realms, encounter memorable characters, uncover relics
              of forgotten ages, and discover the details that bring this world to life. Each entry
              offers a glimpse into a larger journey, with countless stories still waiting to be
              uncovered.
            </p>
          </Reveal>
          <Reveal direction="up" distance={16} delay={0.14} mode="mount">
            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('gallery-collection')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="font-display text-[1.18rem] bg-white text-[#111111] border-2 border-black rounded-[10px] shadow-[4px_4px_0_#000000] px-6 py-2.5 cursor-pointer whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-neutral-200 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#000000]"
              >
                Explore the Gallery
              </button>
              <a
                href={getRoutePath('projects')}
                onClick={(e) => handleSpaClick(e, 'projects', onNavigate)}
                className="font-display text-[1.12rem] bg-black/80 text-white border-2 border-white rounded-[10px] shadow-[4px_4px_0_#000000] px-5 py-2.5 no-underline whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-black hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#000000]"
              >
                Check Out Projects
              </a>
            </div>
          </Reveal>
        </motion.div>
      </div>

      {/* 2. Pure Image Gallery Section */}
      <PageBand tone="deep">
        <div id="gallery-collection" className="scroll-mt-24">
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5">
            {WORB_GALLERY_ITEMS.map((item, index) => (
              <figure key={item.id} className="m-0 break-inside-avoid mb-5">
                <button
                  type="button"
                  onClick={() => setInspectedItem(item)}
                  aria-label={`View ${item.title ?? item.alt}`}
                  className={`group relative block w-full overflow-hidden border-2 border-[#002e8b] rounded-[16px] shadow-[5px_5px_0_#002e8b] cursor-pointer p-0 text-left transition-transform duration-150 hover:-translate-y-0.5 ${
                    item.transparentBackdrop
                      ? "bg-[#0b1c6d] bg-[url('/assets/aistudio/Untitled_Design_-_1_e7ba4fc4.png')] bg-cover bg-center"
                      : 'bg-[#dce6ff]'
                  }`}
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    loading={index < 6 ? 'eager' : 'lazy'}
                    fetchPriority={index < 2 ? 'high' : undefined}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="block w-full h-auto transition-transform duration-200 group-hover:scale-[1.02]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[#020922]/0 group-hover:bg-[#020922]/10 transition-colors duration-150"
                  />
                </button>
                <figcaption className="sr-only">
                  {item.title ? `${item.title}: ` : ''}
                  {item.alt} — Illustrated by {item.creator ?? 'Rohan Baldua'}
                  {item.date ? ` (${item.date})` : ''}
                  {getDetectedCharactersLabel(item) !== 'None'
                    ? `. Characters featured: ${getDetectedCharactersLabel(item)}.`
                    : '.'}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </PageBand>

      <WaveDivider from="deep" to="navy" variant={1} />

      {/* 3. Contribute Art & Follow Releases */}
      <PageBand tone="navy" isLast>
        <Reveal direction="up" distance={20}>
          <Panel variant="cobalt" className="p-7 sm:p-9">
            <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-6 lg:gap-8 items-center">
              <div>
                <p className="text-xs sm:text-sm tracking-[0.04em] text-[#0a3ea8] font-bold mt-0 mb-2">
                  Hobby Artists · Character Sheets · Fresh Drops
                </p>
                <h2 className="text-[clamp(1.9rem,4vw,2.85rem)] text-[#06184c] text-balance mt-0 mb-3">
                  Want to Create Artwork for WoRB-CU?
                </h2>
                <p className="text-[#1e356d] max-w-[60ch] m-0">
                  New webcomic panels, character illustrations, and experimental concepts are added
                  as the universe grows. Catch fresh work-in-progress art on the official Discord
                  server or reach out directly to collaborate with Project WoRB.
                </p>
              </div>

              <div className="flex flex-wrap lg:justify-end items-center gap-3.5">
                <a
                  href={DISCORD_INVITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block font-display text-[1.15rem] bg-[#002e8b] text-white border-[3px] border-[#06184c] rounded-[10px] shadow-[4px_4px_0_#06184c] px-5 py-2.5 no-underline whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#0a3ea8] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#06184c]"
                >
                  Join the Discord Hub
                </a>
                <a
                  href={DEVIANTART_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block font-display text-[1.15rem] bg-[#eef3ff] text-[#06184c] border-[3px] border-[#002e8b] rounded-[10px] shadow-[4px_4px_0_#06184c] px-5 py-2.5 no-underline whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-white hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#06184c]"
                >
                  DeviantArt Gallery &rarr;
                </a>
                <a
                  href={getRoutePath('contact')}
                  onClick={(e) => handleSpaClick(e, 'contact', onNavigate)}
                  className="inline-block font-display text-[1.15rem] bg-white text-[#06184c] border-[3px] border-[#002e8b] rounded-[10px] shadow-[4px_4px_0_#06184c] px-5 py-2.5 no-underline whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#eef3ff] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#06184c]"
                >
                  Contact The Master Himself
                </a>
              </div>
            </div>
          </Panel>
        </Reveal>
      </PageBand>

      {/* Lightbox Image Viewer */}
      <AnimatePresence>
        {inspectedItem && (
          <motion.div
            key={inspectedItem.id}
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-lightbox-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: GALLERY_EASE }}
            className="fixed inset-0 z-50 bg-[#020922]/88 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center overflow-y-auto"
            onClick={() => setInspectedItem(null)}
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 6 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: GALLERY_EASE }}
              className="w-full max-w-[960px] bg-white text-[#06184c] border-[3px] border-[#06184c] rounded-[20px] shadow-[10px_10px_0_#002e8b] overflow-hidden my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className={`relative flex items-center justify-center border-b-2 border-[#06184c] ${
                  inspectedItem.transparentBackdrop
                    ? "bg-[#0b1c6d] bg-[url('/assets/aistudio/Untitled_Design_-_1_e7ba4fc4.png')] bg-cover bg-center"
                    : 'bg-[#041138]'
                }`}
              >
                <div className="relative inline-block max-w-full">
                  <img
                    src={inspectedItem.src}
                    alt={inspectedItem.alt}
                    width={inspectedItem.width}
                    height={inspectedItem.height}
                    referrerPolicy="no-referrer"
                    className="block max-h-[62svh] sm:max-h-[68svh] w-auto max-w-full h-auto"
                  />
                  {inspectedItem.atarySpot && (
                    <AtaryInfoDot x={inspectedItem.atarySpot.x} y={inspectedItem.atarySpot.y} />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedItem(null)}
                  aria-label="Close image viewer"
                  className="absolute top-3 right-3 z-10 font-display text-sm sm:text-base bg-white text-[#06184c] border-2 border-[#06184c] rounded-[8px] px-3.5 py-1.5 cursor-pointer whitespace-nowrap shadow-[2px_2px_0_#06184c] hover:bg-[#dce6ff] transition-colors"
                >
                  Close
                </button>
              </div>

              <div className="px-5 sm:px-6 py-4 bg-white">
                <h2
                  id="gallery-lightbox-title"
                  className="font-display text-[1.35rem] sm:text-[1.6rem] leading-tight text-[#06184c] text-balance break-words m-0"
                >
                  {inspectedItem.title ?? `Artwork #${inspectedIndex + 1}`}
                </h2>

                <dl className="m-0 mt-3 grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-2.5 text-sm">
                  <div>
                    <dt className="text-xs font-bold tracking-[0.03em] text-[#0a3ea8]">
                      Character(s) Featured
                    </dt>
                    <dd className="m-0 mt-0.5 text-[#06184c] font-medium">
                      {getDetectedCharactersLabel(inspectedItem)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold tracking-[0.03em] text-[#0a3ea8]">
                      Creator
                    </dt>
                    <dd className="m-0 mt-0.5 text-[#06184c] font-medium">
                      {inspectedItem.creator ?? 'To be added'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold tracking-[0.03em] text-[#0a3ea8]">
                      Date Made
                    </dt>
                    <dd className="m-0 mt-0.5 text-[#06184c] font-medium tabular-nums">
                      {inspectedItem.date ?? 'To be added'}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="px-5 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 bg-[#f7f9ff] border-t border-[#dce6ff]">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => stepInspected(-1)}
                    className="font-display text-base bg-[#eef3ff] text-[#002e8b] border-2 border-[#3868d6] rounded-[9px] px-4 py-1.5 cursor-pointer whitespace-nowrap shrink-0 hover:bg-[#002e8b] hover:text-white hover:border-[#06184c] transition-colors"
                  >
                    &larr; Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => stepInspected(1)}
                    className="font-display text-base bg-[#eef3ff] text-[#002e8b] border-2 border-[#3868d6] rounded-[9px] px-4 py-1.5 cursor-pointer whitespace-nowrap shrink-0 hover:bg-[#002e8b] hover:text-white hover:border-[#06184c] transition-colors"
                  >
                    Next &rarr;
                  </button>
                </div>

                <span className="font-display text-sm sm:text-base text-[#0a3ea8] tabular-nums">
                  {inspectedIndex + 1} / {WORB_GALLERY_ITEMS.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
