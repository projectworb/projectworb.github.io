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
import { getRoutePath, ROUTE_META, RouteId, VALID_ROUTES, WORB_PROJECTS } from './data/worbData';
import { AboutView } from './views/AboutView';
import { ContactView } from './views/ContactView';
import { DonateView } from './views/DonateView';
import { GalleryView } from './views/GalleryView';
import { HomeView } from './views/HomeView';
import { PrivacyView } from './views/PrivacyView';
import { ProjectsView } from './views/ProjectsView';
import { RoadmapView } from './views/RoadmapView';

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

export default function App() {
  const [activeRoute, setActiveRoute] = useState<RouteId>(() => parseRouteFromLocation());
  const [messageDraft, setMessageDraft] = useState<string>('');
  const [focusMessageTrigger, setFocusMessageTrigger] = useState<number>(0);
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true);

  useLayoutEffect(() => {
    document.documentElement.classList.remove('worb-booting');
  }, []);

  useEffect(() => {
    const meta = ROUTE_META[activeRoute];
    const cleanPath = window.location.pathname
      .replace(/\/index\.html$/i, '')
      .replace(/^\/+|\/+$/g, '')
      .toLowerCase();
    const pathProjectSlug = cleanPath.startsWith('projects/')
      ? cleanPath.slice('projects/'.length)
      : '';
    const projectParam = new URLSearchParams(window.location.search).get('project')?.toLowerCase();
    const activeProjectSlug = pathProjectSlug || projectParam;
    if (activeRoute === 'projects' && activeProjectSlug === 'the-product') {
      document.title = 'The Product - Webcomic';
    } else {
      document.title = meta.title;
    }
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);
    const ogTitleEl = document.querySelector('meta[property="og:title"]');
    if (ogTitleEl) ogTitleEl.setAttribute('content', meta.title);
    const ogDescEl = document.querySelector('meta[property="og:description"]');
    if (ogDescEl) ogDescEl.setAttribute('content', meta.description);
    const ogUrlEl = document.querySelector('meta[property="og:url"]');
    if (ogUrlEl) ogUrlEl.setAttribute('content', meta.canonicalUrl);
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute('href', meta.canonicalUrl);
  }, [activeRoute]);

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

  useEffect(() => {
    function handleLocationChange() {
      setActiveRoute(parseRouteFromLocation());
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
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minDurationMs = reducedMotion ? 900 : 3000;
    const maxTimeoutMs = 5500;

    let minElapsed = false;
    let docLoaded = document.readyState === 'complete';

    function maybeFinish() {
      if (!cancelled && minElapsed && docLoaded) {
        setIsInitialLoading(false);
      }
    }

    function handleLoad() {
      docLoaded = true;
      maybeFinish();
    }

    const minTimer = window.setTimeout(() => {
      minElapsed = true;
      maybeFinish();
    }, minDurationMs);

    const safetyTimer = window.setTimeout(() => {
      if (!cancelled) {
        setIsInitialLoading(false);
      }
    }, maxTimeoutMs);

    if (!docLoaded) {
      window.addEventListener('load', handleLoad, { once: true });
    }

    return () => {
      cancelled = true;
      window.clearTimeout(minTimer);
      window.clearTimeout(safetyTimer);
      window.removeEventListener('load', handleLoad);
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
            {activeRoute === 'projects' && <ProjectsView onNavigate={(route) => navigateTo(route)} />}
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
