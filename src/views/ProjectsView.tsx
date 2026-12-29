import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { AtaryInfoDot } from '../components/AtaryProfile';
import { getModalCardMotion } from '../components/CardMotion';
import { Panel, PlainList } from '../components/Panel';
import { Reveal } from '../components/Reveal';
import { PageBand, WaveDivider } from '../components/SectionDivider';
import {
  DISCORD_INVITE_URL,
  getRoutePath,
  handleSpaClick,
  PROJECT_CATEGORIES,
  ProjectCategory,
  RouteId,
  syncDocumentMeta,
  WORB_GALLERY_ITEMS,
  WORB_PROJECTS,
  WorbProject,
} from '../data/worbData';

interface ProjectsViewProps {
  onNavigate: (route: RouteId) => void;
  onOpenProject?: (projectId: string) => void;
}

const PREVIEW_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function syncUrlProjectParam(projectId: string | null) {
  if (typeof window === 'undefined' || window.location.protocol === 'file:') return;
  try {
    const url = new URL(window.location.href);
    url.searchParams.delete('project');
    url.pathname = projectId ? `/projects/${projectId}` : '/projects';
    const nextHref = `${url.pathname}${url.search}${url.hash}`;
    const currentHref = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextHref !== currentHref) {
      window.history.replaceState(null, '', nextHref);
    }
  } catch {
    // Ignore restricted history environments
  }
}

function readInitialProjectFromLocation(): WorbProject | null {
  if (typeof window === 'undefined') return null;
  const cleanPath = window.location.pathname
    .replace(/\/index\.html$/i, '')
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase();
  const pathSlug = cleanPath.startsWith('projects/') ? cleanPath.slice('projects/'.length) : '';
  const querySlug = new URLSearchParams(window.location.search).get('project')?.toLowerCase() ?? '';
  const targetSlug = pathSlug || querySlug;
  if (!targetSlug) return null;
  return WORB_PROJECTS.find((project) => project.id === targetSlug) ?? null;
}

export function ProjectsView({ onNavigate, onOpenProject }: ProjectsViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All');
  const [inspectedProject, setInspectedProject] = useState<WorbProject | null>(() => {
    const initial = readInitialProjectFromLocation();
    return initial && initial.id === 'the-product' ? null : initial;
  });
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const heroContentY = useTransform(scrollYProgress, [0, 1], [0, 36]);
  const heroVisualY = useTransform(scrollYProgress, [0, 1], [0, 18]);

  const visibleProjects =
    selectedCategory === 'All'
      ? WORB_PROJECTS
      : WORB_PROJECTS.filter((project) => project.category === selectedCategory);

  function openProjectModal(project: WorbProject) {
    if (project.id === 'the-product' && onOpenProject) {
      onOpenProject(project.id);
      return;
    }
    setInspectedProject(project);
    syncUrlProjectParam(project.id);
  }

  function closeProjectModal() {
    setInspectedProject(null);
    syncUrlProjectParam(null);
  }

  useEffect(() => {
    if (inspectedProject) {
      syncUrlProjectParam(inspectedProject.id);
    }
  }, [inspectedProject]);

  useEffect(() => {
    function handlePopState() {
      setInspectedProject(readInitialProjectFromLocation());
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (!inspectedProject) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        closeProjectModal();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inspectedProject]);

  useEffect(() => {
    syncDocumentMeta('projects', inspectedProject?.id ?? null);
  }, [inspectedProject]);

  function scrollToCreations() {
    document.getElementById('creations-gallery')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <section className="worb-view-enter" aria-labelledby="projects-title">
      {/* 1. Universe Showcase Hero */}
      <div
        ref={heroRef}
        className="relative w-full overflow-hidden bg-[#0b1c6d] text-[#eef3ff] border-b-2 border-white"
      >
        <motion.div
          aria-hidden="true"
          style={prefersReducedMotion ? undefined : { y: heroBgY }}
          className={`pointer-events-none absolute ${
            prefersReducedMotion ? 'inset-0' : '-top-[150px] inset-x-0 bottom-0'
          } bg-[url('/assets/aistudio/Untitled_Design_-_1_e7ba4fc4.png')] bg-cover bg-center will-change-transform`}
        />
        <div className="relative z-[1] max-w-[1380px] mx-auto px-5 pt-24 pb-10 sm:pt-28 sm:pb-12 min-h-[clamp(600px,100svh,840px)] flex items-center">
          <div className="w-full grid grid-cols-1 lg:grid-cols-[0.82fr_1.18fr] gap-7 lg:gap-10 items-center">
            <motion.div
              style={prefersReducedMotion ? undefined : { y: heroContentY }}
              className="flex flex-col justify-center gap-5 sm:gap-6"
            >
              <Reveal direction="left" distance={22} mode="mount">
                <p className="text-xs sm:text-sm tracking-[0.04em] text-[#a9c7ff] font-bold mt-0 mb-3">
                  Featured Webcomic · Story &amp; Illustrations by The Master Himself (Rohan Baldua)
                </p>
                <h1
                  id="projects-title"
                  className="text-[clamp(2.5rem,4.9vw,4.25rem)] leading-[1.03] text-[#eef3ff] text-balance mt-0 mb-0"
                >
                  The Product — Now Featured in WoRB-CU
                </h1>
              </Reveal>

              <Reveal direction="right" distance={20} delay={0.08} mode="mount">
                <p className="text-[1.05rem] sm:text-[1.14rem] leading-[1.66] text-[#dce6ff] max-w-[54ch] mt-0 mb-4">
                  <strong className="text-[#eef3ff]">The Product</strong> follows Atary Niatzon, a
                  14-year-old CEO who launches an experimental AI chatbot with her colleagues. When
                  the system is hacked and released to the public, a global scandal erupts, placing
                  them at the centre of an international manhunt. What begins as a technology
                  project quickly spirals into a chaotic adventure exploring artificial
                  intelligence, extremism, censorship, accountability, and the unintended
                  consequences of powerful technology.
                </p>
                <div className="border-t border-[#3868d6]/50 pt-3.5 text-sm text-[#a9c7ff] tracking-[0.02em]">
                  <span className="font-bold text-[#eef3ff]">Featured Release:</span>{' '}
                  <span>The Product (Webcomic)</span>
                  <span aria-hidden="true"> · </span>
                  <span>Satirical Sci-Fi</span>
                  <span aria-hidden="true"> · </span>
                  <span>Atary Niatzon</span>
                  <span aria-hidden="true"> · </span>
                  <span>WoRB-CU</span>
                </div>
              </Reveal>

              <Reveal direction="up" distance={16} delay={0.14} mode="mount">
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <a
                    href="/projects/the-product"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                        return;
                      }
                      e.preventDefault();
                      openProjectModal(WORB_PROJECTS[0]);
                    }}
                    className="inline-block font-display text-[1.2rem] bg-[#0a3ea8] text-[#eef3ff] border-2 border-[#3868d6] rounded-[10px] shadow-[4px_4px_0_#020922] px-6 py-3 no-underline cursor-pointer whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#154ec4] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#020922]"
                  >
                    Explore The Product
                  </a>
                  <button
                    type="button"
                    onClick={scrollToCreations}
                    className="font-display text-[1.12rem] bg-[#041138]/75 text-[#dce6ff] border-2 border-[#3868d6] rounded-[10px] shadow-[4px_4px_0_#020922] px-5 py-2.5 cursor-pointer whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#06184c] hover:text-[#eef3ff] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#020922]"
                  >
                    Check Out All Creations
                  </button>
                </div>
              </Reveal>
            </motion.div>

            <motion.div style={prefersReducedMotion ? undefined : { y: heroVisualY }}>
              <Reveal direction="right" distance={26} delay={0.1} mode="mount">
                <div className="flex flex-col gap-3.5">
                  <div className="relative w-full">
                    <img
                      src="/assets/aistudio/unnamed_dd4b4dbf.png"
                      width={1517}
                      height={1037}
                      fetchPriority="high"
                      referrerPolicy="no-referrer"
                      alt="Atary Niatzon sprinting forward with the Synworld emblem as Prof. Rosemary Sunshine, Rajesh, Charley, Clover, and the WoRB cast chase behind her"
                      className="block w-full h-auto"
                    />
                    <AtaryInfoDot x={24} y={58} />
                  </div>
                  <div className="px-1">
                    <div className="text-xs sm:text-sm tracking-[0.04em] text-[#a9c7ff] mb-0.5">
                      Featured Webcomic · Satirical Science Fiction
                    </div>
                    <div className="font-display text-2xl sm:text-[1.85rem] leading-tight text-[#eef3ff]">
                      The Product
                    </div>
                  </div>
                </div>
              </Reveal>
            </motion.div>
          </div>
        </div>
      </div>

      {/* 2. Interactive Universe Gallery */}
      <PageBand tone="deep">
        <div id="creations-gallery" className="scroll-mt-24">
          <Reveal direction="up" distance={18}>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="text-[clamp(2rem,4.6vw,3.15rem)] text-[#06184c] text-balance mt-0 mb-2">
                  Creations &amp; Story Worlds
                </h2>
                <p className="text-[#1e356d] max-w-[62ch] m-0">
                  Select the creation card to read the extended webcomic overview, themes, and
                  official artwork.
                </p>
              </div>
              <div className="text-sm text-[#0a3ea8] font-display tabular-nums whitespace-nowrap shrink-0">
                Showing {visibleProjects.length} of {WORB_PROJECTS.length}{' '}
                {WORB_PROJECTS.length === 1 ? 'creation' : 'creations'}
              </div>
            </div>
          </Reveal>

          {WORB_PROJECTS.length > 1 && (
            <Reveal direction="up" distance={14} delay={0.05}>
              <div
                className="flex flex-wrap items-center gap-2.5 mb-8"
                role="group"
                aria-label="Filter creations by format"
              >
                {(['All', ...PROJECT_CATEGORIES] as const).map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelectedCategory(category)}
                      className={`font-display text-base sm:text-[1.05rem] border-2 rounded-[10px] px-4 py-2 cursor-pointer whitespace-nowrap shrink-0 transition-all duration-150 ${
                        isActive
                          ? 'bg-[#002e8b] text-white border-[#06184c] shadow-[3px_3px_0_#06184c]'
                          : 'bg-white text-[#06184c] border-[#3868d6] hover:bg-[#eef3ff] hover:border-[#002e8b] hover:text-[#002e8b]'
                      }`}
                    >
                      {category === 'All' ? 'All Creations' : category}
                    </button>
                  );
                })}
              </div>
            </Reveal>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleProjects.map((project, idx) => (
              <Reveal
                key={project.id}
                direction={idx % 3 === 0 ? 'left' : idx % 3 === 1 ? 'up' : 'right'}
                distance={22}
                delay={(idx % 3) * 0.06}
                className="h-full"
              >
                <article className="h-full bg-white border-2 border-[#002e8b] rounded-[18px] shadow-[6px_6px_0_#002e8b] overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5">
                  <div>
                    <button
                      type="button"
                      onClick={() => openProjectModal(project)}
                      className="group relative block w-full overflow-hidden border-b-2 border-[#002e8b] cursor-pointer text-left p-0 bg-transparent"
                      aria-label={`Preview story and artwork for ${project.title}`}
                    >
                      <img
                        src={project.image}
                        alt={project.imageAlt}
                        width={project.imageWidth}
                        height={project.imageHeight}
                        referrerPolicy="no-referrer"
                        className="block w-full h-auto"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-[#020922]/0 group-hover:bg-[#020922]/20 transition-colors duration-150"
                      />
                    </button>

                    <div className="p-5 sm:p-6 pb-4">
                      <div className="text-xs sm:text-[13px] tracking-[0.02em] text-[#0a3ea8] mb-2">
                        <span>{project.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{project.vibe}</span>
                      </div>
                      <h3 className="text-[1.6rem] leading-tight text-[#06184c] text-balance mt-0 mb-2.5">
                        {project.title}
                      </h3>
                      <p className="text-[0.98rem] leading-[1.6] text-[#1e356d] m-0">
                        {project.summary}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-2 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => openProjectModal(project)}
                      className="font-display text-base bg-[#eef3ff] text-[#002e8b] border-2 border-[#3868d6] rounded-[9px] px-4 py-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#002e8b] hover:text-white hover:border-[#06184c]"
                    >
                      {project.id === 'the-product' ? 'Open Full Page →' : 'Preview Story & Art'}
                    </button>
                    <span className="text-xs text-[#1e356d] whitespace-nowrap shrink-0">
                      {project.entryPoint}
                    </span>
                  </div>
                </article>
              </Reveal>
            ))}

            <Reveal direction="up" distance={22} delay={0.06} className="h-full">
              <article className="h-full bg-[#06184c] text-white border-2 border-white rounded-[18px] shadow-[6px_6px_0_#002e8b] overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5">
                <div>
                  <div className="relative aspect-[2732/2048] bg-black border-b-2 border-[#3868d6] flex items-center justify-center overflow-hidden">
                    <div className="relative w-full">
                      <a
                        href={getRoutePath('gallery')}
                        onClick={(e) => handleSpaClick(e, 'gallery', onNavigate)}
                        className="group relative block w-full overflow-hidden cursor-pointer text-left p-0 bg-black"
                        aria-label="Open the WoRB Gallery page"
                      >
                        <img
                          src="/assets/aistudio/Untitled_-_25_January_2026_22.37_dc296c26.jpg"
                          alt="WoRB Gallery artwork collage featuring Atary, Charley, and scenes across the WoRB Cartoon Universe"
                          width={2200}
                          height={1257}
                          referrerPolicy="no-referrer"
                          className="block w-full h-auto transition-transform duration-200 group-hover:scale-[1.02]"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors duration-150"
                        />
                      </a>
                      <AtaryInfoDot x={47} y={24} size="sm" />
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 pb-4">
                    <div className="text-xs sm:text-[13px] tracking-[0.02em] text-[#a9c7ff] mb-2">
                      <span>Visual Archive</span>
                      <span aria-hidden="true"> · </span>
                      <span>Artworks &amp; Character Sheets</span>
                    </div>
                    <h3 className="text-[1.6rem] leading-tight text-white text-balance mt-0 mb-2.5">
                      WoRB Gallery
                    </h3>
                    <p className="text-[0.98rem] leading-[1.6] text-[#dce6ff] m-0">
                      Explore illustrations, character ensembles, concept sketches, and scenes from
                      across the World of Rohan Baldua Cartoon Universe.
                    </p>
                  </div>
                </div>

                <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-2 flex items-center justify-between gap-3">
                  <a
                    href={getRoutePath('gallery')}
                    onClick={(e) => handleSpaClick(e, 'gallery', onNavigate)}
                    className="inline-block font-display text-base bg-white text-[#06184c] border-2 border-[#a9c7ff] rounded-[9px] px-4 py-2 no-underline whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#dce6ff] hover:border-white"
                  >
                    Open WoRB Gallery &rarr;
                  </a>
                  <span className="text-xs text-[#a9c7ff] whitespace-nowrap shrink-0">
                    {WORB_GALLERY_ITEMS.length} Artworks
                  </span>
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </PageBand>

      <WaveDivider from="deep" to="navy" variant={1} />

      {/* 3. Where to Start Guide for New Visitors */}
      <PageBand tone="navy">
        <Reveal direction="up" distance={18}>
          <h2 className="text-[clamp(2rem,4.6vw,3.15rem)] text-[#06184c] text-balance mt-0 mb-2">
            First Time Here? Pick Your Entry Point
          </h2>
          <p className="text-[#1e356d] max-w-[64ch] mb-7">
            Every creation in WoRB-CU connects into one giant universe—so pick whichever doorway
            matches your taste best.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Reveal direction="left" distance={22} delay={0.05} className="h-full">
            <Panel variant="cobalt" className="h-full flex flex-col justify-between gap-4">
              <div>
                <h3 className="text-[1.65rem] text-[#06184c] tabular-nums mt-0 mb-2">
                  01. Read The Product
                </h3>
                <p className="text-[#1e356d] m-0">
                  Dive straight into our flagship webcomic—where 14-year-old CEO{' '}
                  <strong className="text-[#06184c]">Atary Niatzon</strong> launches an experimental
                  AI chatbot that gets hijacked and sparks an international manhunt.
                </p>
              </div>
              <div>
                <a
                  href="/projects/the-product"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                      return;
                    }
                    e.preventDefault();
                    openProjectModal(WORB_PROJECTS[0]);
                  }}
                  className="font-display text-base text-[#002e8b] underline decoration-[#3868d6]/70 decoration-2 underline-offset-4 hover:text-[#06184c] whitespace-nowrap"
                >
                  Open The Product page
                </a>
              </div>
            </Panel>
          </Reveal>

          <Reveal direction="up" distance={22} delay={0.1} className="h-full">
            <Panel variant="royal" className="h-full flex flex-col justify-between gap-4">
              <div>
                <h3 className="text-[1.65rem] text-[#06184c] tabular-nums mt-0 mb-2">
                  02. Learn About WoRB
                </h3>
                <p className="text-[#1e356d] m-0">
                  Curious how <strong className="text-[#06184c]">Rohan Baldua</strong> founded
                  WoRB-CU, what we aim to build first, and how to preview{' '}
                  <strong className="text-[#06184c]">WoRB Abridged</strong> lore? Start with our
                  origins and universe database.
                </p>
              </div>
              <div>
                <a
                  href={getRoutePath('about')}
                  onClick={(e) => handleSpaClick(e, 'about', onNavigate)}
                  className="font-display text-base text-[#002e8b] underline decoration-[#3868d6]/70 decoration-2 underline-offset-4 hover:text-[#06184c] whitespace-nowrap"
                >
                  Explore About &amp; WoRB Lore
                </a>
              </div>
            </Panel>
          </Reveal>

          <Reveal direction="right" distance={22} delay={0.15} className="h-full">
            <Panel variant="deep" className="h-full flex flex-col justify-between gap-4">
              <div>
                <h3 className="text-[1.65rem] text-[#06184c] tabular-nums mt-0 mb-2">
                  03. Follow the Roadmaps
                </h3>
                <p className="text-[#1e356d] m-0">
                  Want to see how Project WoRB builds its ecosystem, completes core webcomic
                  instalments, and grows toward animation and multimedia releases? Inspect all four
                  strategy dossiers.
                </p>
              </div>
              <div>
                <a
                  href={getRoutePath('roadmap')}
                  onClick={(e) => handleSpaClick(e, 'roadmap', onNavigate)}
                  className="font-display text-base text-[#002e8b] underline decoration-[#3868d6]/70 decoration-2 underline-offset-4 hover:text-[#06184c] whitespace-nowrap"
                >
                  See the Project WoRB Roadmaps
                </a>
              </div>
            </Panel>
          </Reveal>
        </div>
      </PageBand>

      <WaveDivider from="navy" to="deep" variant={2} />

      {/* 4. Community & Fan Invitation */}
      <PageBand tone="deep" isLast>
        <Reveal direction="up" distance={20}>
          <Panel variant="royal" className="p-7 sm:p-9">
            <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-6 lg:gap-8 items-center">
              <div>
                <p className="text-xs sm:text-sm tracking-[0.04em] text-[#0a3ea8] font-bold mt-0 mb-2">
                  Early Drops · Fan Theories · Co-Creation
                </p>
                <h2 className="text-[clamp(1.9rem,4vw,2.85rem)] text-[#06184c] text-balance mt-0 mb-3">
                  Watch the Universe Grow From Day One
                </h2>
                <p className="text-[#1e356d] max-w-[60ch] m-0">
                  Project WoRB is unfolding live with its earliest readers and cartoon fans. Hop
                  into the Discord hub to catch fresh sketches, swap lore theories, or pitch your own
                  wild idea—or reach out directly if you want to collaborate with the team.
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
                  href={getRoutePath('contact')}
                  onClick={(e) => handleSpaClick(e, 'contact', onNavigate)}
                  className="inline-block font-display text-[1.15rem] bg-white text-[#06184c] border-[3px] border-[#002e8b] rounded-[10px] shadow-[4px_4px_0_#06184c] px-5 py-2.5 no-underline whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#eef3ff] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#06184c]"
                >
                  Create With Us
                </a>
              </div>
            </div>
          </Panel>
        </Reveal>
      </PageBand>

      {/* Lightbox Story & Artwork Modal */}
      <AnimatePresence>
        {inspectedProject && (
          <motion.div
            key={inspectedProject.id}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: PREVIEW_EASE }}
            className="fixed inset-0 z-50 bg-[#020922]/85 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center overflow-y-auto [perspective:1400px]"
            onClick={closeProjectModal}
          >
            <motion.div
              {...getModalCardMotion(prefersReducedMotion)}
              className="w-full max-w-[760px] bg-white text-[#06184c] border-[3px] border-[#06184c] rounded-[20px] shadow-[10px_10px_0_#002e8b] overflow-hidden my-auto will-change-transform [transform-style:preserve-3d]"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="relative border-b-2 border-[#06184c]">
              <img
                src={inspectedProject.image}
                alt={inspectedProject.imageAlt}
                width={inspectedProject.imageWidth}
                height={inspectedProject.imageHeight}
                referrerPolicy="no-referrer"
                className="block w-full h-auto"
              />
              <button
                type="button"
                onClick={closeProjectModal}
                aria-label="Close creation preview"
                className="absolute top-3 right-3 z-10 font-display text-sm sm:text-base bg-white text-[#06184c] border-2 border-[#06184c] rounded-[8px] px-3.5 py-1.5 cursor-pointer whitespace-nowrap shadow-[2px_2px_0_#06184c] hover:bg-[#dce6ff] transition-colors"
              >
                Close
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <div className="text-xs sm:text-[13px] tracking-[0.02em] text-[#0a3ea8] mb-1.5">
                <span>{inspectedProject.category}</span>
                <span aria-hidden="true"> · </span>
                <span>{inspectedProject.vibe}</span>
                <span aria-hidden="true"> · </span>
                <span>{inspectedProject.entryPoint}</span>
              </div>

              <h3
                id="project-modal-title"
                className="font-display text-[1.95rem] sm:text-[2.35rem] leading-tight text-[#06184c] text-balance mt-0 mb-3"
              >
                {inspectedProject.title}
              </h3>

              <div className="space-y-3.5 text-[1.03rem] leading-[1.68] text-[#1e356d] mb-5">
                {inspectedProject.synopsis.split('\n\n').map((paragraph, index) => (
                  <p key={index} className="m-0">
                    {paragraph}
                  </p>
                ))}
              </div>

              <div
                className={
                  inspectedProject.posterImage
                    ? 'grid grid-cols-1 sm:grid-cols-[1fr_140px] gap-6 items-start mb-6'
                    : 'mb-6'
                }
              >
                <div>
                  <div className="font-display text-lg text-[#06184c] mb-2">
                    Why Check It Out
                  </div>
                  <PlainList items={inspectedProject.highlights} />
                </div>
                {inspectedProject.posterImage && (
                  <div className="relative w-[140px] rounded-[12px] overflow-hidden border-2 border-[#06184c] shadow-[4px_4px_0_#002e8b] shrink-0">
                    <img
                      src={inspectedProject.posterImage}
                      alt={inspectedProject.posterAlt ?? inspectedProject.imageAlt}
                      width={inspectedProject.posterWidth}
                      height={inspectedProject.posterHeight}
                      referrerPolicy="no-referrer"
                      className="block w-full h-auto"
                    />
                    {inspectedProject.posterAtarySpot && (
                      <AtaryInfoDot
                        x={inspectedProject.posterAtarySpot.x}
                        y={inspectedProject.posterAtarySpot.y}
                        size="sm"
                      />
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#3868d6]/25">
                <a
                  href={getRoutePath(inspectedProject.actionRoute)}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                      return;
                    }
                    e.preventDefault();
                    const targetRoute = inspectedProject.actionRoute;
                    closeProjectModal();
                    onNavigate(targetRoute);
                  }}
                  className="inline-block font-display text-[1.1rem] bg-[#002e8b] text-white border-2 border-[#06184c] rounded-[10px] shadow-[3px_3px_0_#06184c] px-5 py-2 no-underline whitespace-nowrap shrink-0 hover:bg-[#0a3ea8] transition-colors"
                >
                  {inspectedProject.actionLabel}
                </a>
                <button
                  type="button"
                  onClick={closeProjectModal}
                  className="font-display text-base bg-[#eef3ff] text-[#06184c] border-2 border-[#3868d6] rounded-[10px] px-4 py-2 cursor-pointer whitespace-nowrap shrink-0 hover:bg-white transition-colors"
                >
                  Back to Projects
                </button>
              </div>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
