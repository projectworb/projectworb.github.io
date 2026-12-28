/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MotionConfig } from 'motion/react';
import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { AtaryProfileProvider } from './components/AtaryProfile';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { SocialSideRail } from './components/SocialSideRail';
import { WorbLoader } from './components/WorbLoader';
import { getRoutePath, RouteId, syncDocumentMeta, VALID_ROUTES, WORB_PROJECTS } from './data/worbData';
import { AboutView } from './views/AboutView';
import { ContactView } from './views/ContactView';
import { DonateView } from './views/DonateView';
import { GalleryView } from './views/GalleryView';
import { HomeView } from './views/HomeView';
import { PrivacyView } from './views/PrivacyView';
import { ProjectsView } from './views/ProjectsView';
import { RoadmapView } from './views/RoadmapView';
import { TheProductView } from './views/TheProductView';

function isFileProtocol(): boolean {
  return window.location.protocol === 'file:';
}

function parseRouteFromLocation(): RouteId {
  const hashRaw = window.location.hash.replace('#', '').toLowerCase() as RouteId;

  if (!isFileProtocol()) {
    const cleanPath = window.location.pathname
      .replace(/\/index\.html$/i, '')
      .replace(/^\/+|\/+$/g, '')
      .toLowerCase();

    if (cleanPath && VALID_ROUTES.includes(cleanPath as RouteId)) {
      return cleanPath as RouteId;
    }

    if (cleanPath.startsWith('projects/')) {
      const projectSlug = cleanPath.slice('projects/'.length);
      if (WORB_PROJECTS.some((project) => project.id === projectSlug)) {
        return 'projects';
      }
    }

    if (!cleanPath && VALID_ROUTES.includes(hashRaw)) {
      return hashRaw;
    }
  } else if (VALID_ROUTES.includes(hashRaw)) {
    return hashRaw;
  }

  const params = new URLSearchParams(window.location.search);
  if (params.has('donate_status')) return 'donate';

  const projectParam = params.get('project')?.toLowerCase();
  if (projectParam && WORB_PROJECTS.some((project) => project.id === projectParam)) {
    return 'projects';
  }

  return 'home';
}

function parseProjectSlugFromLocation(): string | null {
  if (isFileProtocol()) {
    const hashRaw = window.location.hash.replace('#', '').toLowerCase();
    if (hashRaw.startsWith('projects/')) {
      const slug = hashRaw.slice('projects/'.length);
      if (WORB_PROJECTS.some((project) => project.id === slug)) {
        return slug;
      }
    }
    return null;
  }

  const cleanPath = window.location.pathname
    .replace(/\/index\.html$/i, '')
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase();
  if (cleanPath.startsWith('projects/')) {
    const slug = cleanPath.slice('projects/'.length);
    if (WORB_PROJECTS.some((project) => project.id === slug)) {
      return slug;
    }
  }

  const projectParam = new URLSearchParams(window.location.search).get('project')?.toLowerCase();
  if (projectParam && WORB_PROJECTS.some((project) => project.id === projectParam)) {
    return projectParam;
  }
  return null;
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<RouteId>(() => parseRouteFromLocation());
  const [activeProjectSlug, setActiveProjectSlug] = useState<string | null>(() =>
    parseProjectSlugFromLocation()
  );
  const [messageDraft, setMessageDraft] = useState<string>('');
  const [focusMessageTrigger, setFocusMessageTrigger] = useState<number>(0);
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true);

  useLayoutEffect(() => {
    document.documentElement.classList.remove('worb-booting');
  }, []);

  useEffect(() => {
    syncDocumentMeta(activeRoute, activeRoute === 'projects' ? activeProjectSlug : null);
  }, [activeRoute, activeProjectSlug]);

  useEffect(() => {
    if (isFileProtocol()) return;
    const hashRaw = window.location.hash.replace('#', '').toLowerCase() as RouteId;
    const cleanPath = window.location.pathname.replace(/\/index\.html$/i, '').replace(/^\/+|\/+$/g, '');
    if (!cleanPath && VALID_ROUTES.includes(hashRaw)) {
      const target = `${getRoutePath(hashRaw)}${window.location.search}`;
      try {
        window.history.replaceState(null, '', target);
      } catch {
        // Ignore history restriction
      }
    }
  }, []);

  const navigateTo = useCallback((route: RouteId, pushHistory = true) => {
    const nextRoute = VALID_ROUTES.includes(route) ? route : 'home';
    setActiveRoute(nextRoute);
    setActiveProjectSlug(null);

    if (pushHistory) {
      if (isFileProtocol()) {
        if (window.location.hash !== `#${nextRoute}`) {
          window.location.hash = nextRoute;
        }
      } else {
        const nextPath = getRoutePath(nextRoute);
        const normalizedCurrent =
          window.location.pathname.replace(/\/index\.html$/i, '').replace(/\/+$/, '') || '/';
        if (normalizedCurrent !== nextPath || window.location.search || window.location.hash) {
          try {
            window.history.pushState(null, '', nextPath);
            window.dispatchEvent(new PopStateEvent('popstate'));
          } catch {
            window.location.assign(nextPath);
          }
        }
      }
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, []);

  const openProjectPage = useCallback((projectId: string) => {
    const normalizedId = projectId.toLowerCase();
    if (!WORB_PROJECTS.some((project) => project.id === normalizedId)) {
      navigateTo('projects');
      return;
    }

    setActiveRoute('projects');
    setActiveProjectSlug(normalizedId);

    if (isFileProtocol()) {
      window.location.hash = `projects/${normalizedId}`;
    } else {
      const nextPath = `/projects/${normalizedId}`;
      const normalizedCurrent =
        window.location.pathname.replace(/\/index\.html$/i, '').replace(/\/+$/, '') || '/';
      if (normalizedCurrent !== nextPath || window.location.search || window.location.hash) {
        try {
          window.history.pushState(null, '', nextPath);
        } catch {
          window.location.assign(nextPath);
        }
      }
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [navigateTo]);

  useEffect(() => {
    function handleLocationChange() {
      setActiveRoute(parseRouteFromLocation());
      setActiveProjectSlug(parseProjectSlugFromLocation());
    }
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const maxTimeoutMs = 8000;

    function finishLoading() {
      if (!cancelled) {
        setIsInitialLoading(false);
      }
    }

    function waitForWindowLoad(): Promise<void> {
      if (document.readyState === 'complete') {
        return Promise.resolve();
      }
      return new Promise((resolve) => {
        window.addEventListener('load', () => resolve(), { once: true });
      });
    }

    function waitForFonts(): Promise<void> {
      if (!document.fonts?.ready) {
        return Promise.resolve();
      }
      return document.fonts.ready.then(
        () => undefined,
        () => undefined
      );
    }

    function waitForEagerImages(): Promise<void> {
      const eagerImages = Array.from(document.querySelectorAll('main img')).filter(
        (img): img is HTMLImageElement => img instanceof HTMLImageElement && img.loading !== 'lazy'
      );
      if (eagerImages.length === 0) return Promise.resolve();

      return Promise.all(
        eagerImages.map((img) => {
          const decodeImage = () =>
            img.naturalWidth > 0 && typeof img.decode === 'function'
              ? img.decode().catch(() => undefined)
              : Promise.resolve();

          if (img.complete) return decodeImage();
          return new Promise<void>((resolve) => {
            const done = () => {
              void decodeImage().finally(resolve);
            };
            img.addEventListener('load', done, { once: true });
            img.addEventListener('error', done, { once: true });
          });
        })
      ).then(() => undefined);
    }

    const safetyTimer = window.setTimeout(finishLoading, maxTimeoutMs);

    Promise.all([waitForWindowLoad(), waitForFonts()]).then(() => {
      if (cancelled) return;
      return waitForEagerImages().then(finishLoading);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AtaryProfileProvider onNavigate={(route) => navigateTo(route)}>
        <WorbLoader isLoading={isInitialLoading} />
        <div className="min-h-screen flex flex-col bg-white text-[#06184c]">
          <Header activeRoute={activeRoute} onNavigate={(route) => navigateTo(route)} />

          <main className="flex-1 overflow-x-clip">
            {activeRoute === 'home' && <HomeView onNavigate={(route) => navigateTo(route)} />}
            {activeRoute === 'about' && <AboutView onNavigate={(route) => navigateTo(route)} />}
            {activeRoute === 'projects' &&
              (activeProjectSlug === 'the-product' ? (
                <TheProductView
                  onNavigate={(route) => navigateTo(route)}
                  onBackToProjects={() => navigateTo('projects')}
                />
              ) : (
                <ProjectsView
                  onNavigate={(route) => navigateTo(route)}
                  onOpenProject={openProjectPage}
                />
              ))}
            {activeRoute === 'gallery' && <GalleryView onNavigate={(route) => navigateTo(route)} />}
            {activeRoute === 'roadmap' && <RoadmapView onNavigate={(route) => navigateTo(route)} />}
            {activeRoute === 'donate' && <DonateView onNavigate={(route) => navigateTo(route)} />}
            {activeRoute === 'contact' && (
              <ContactView
                messageDraft={messageDraft}
                onMessageDraftChange={setMessageDraft}
                focusMessageTrigger={focusMessageTrigger}
                onNavigate={(route) => navigateTo(route)}
              />
            )}
            {activeRoute === 'privacy' && <PrivacyView onNavigate={(route) => navigateTo(route)} />}
          </main>

          <Footer onNavigate={(route) => navigateTo(route)} />
          <SocialSideRail />
        </div>
      </AtaryProfileProvider>
    </MotionConfig>
  );
}
