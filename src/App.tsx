/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MotionConfig } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { AtaryProfileProvider } from './components/AtaryProfile';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { WorbLoader } from './components/WorbLoader';
import { RouteId, VALID_ROUTES } from './data/worbData';
import { AboutView } from './views/AboutView';
import { ContactView } from './views/ContactView';
import { DonateView } from './views/DonateView';
import { GalleryView } from './views/GalleryView';
import { HomeView } from './views/HomeView';
import { ProjectsView } from './views/ProjectsView';
import { RoadmapView } from './views/RoadmapView';

function parseHashRoute(): RouteId {
  const raw = window.location.hash.replace('#', '').toLowerCase() as RouteId;
  if (VALID_ROUTES.includes(raw)) return raw;

  const params = new URLSearchParams(window.location.search);
  if (params.has('donate_status')) return 'donate';

  return 'home';
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<RouteId>(() => parseHashRoute());
  const [messageDraft, setMessageDraft] = useState<string>('');
  const [focusMessageTrigger, setFocusMessageTrigger] = useState<number>(0);
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true);

  const navigateTo = useCallback((route: RouteId, pushHash = true) => {
    const nextRoute = VALID_ROUTES.includes(route) ? route : 'home';
    setActiveRoute(nextRoute);

    if (pushHash && window.location.hash !== `#${nextRoute}`) {
      try {
        window.history.pushState(null, '', `#${nextRoute}`);
      } catch {
        window.location.hash = nextRoute;
      }
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, []);

  useEffect(() => {
    function handleHashChange() {
      setActiveRoute(parseHashRoute());
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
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
            {activeRoute === 'donate' && <DonateView />}
            {activeRoute === 'contact' && (
              <ContactView
                messageDraft={messageDraft}
                onMessageDraftChange={setMessageDraft}
                focusMessageTrigger={focusMessageTrigger}
              />
            )}
          </main>

          <Footer onNavigate={(route) => navigateTo(route)} />
        </div>
      </AtaryProfileProvider>
    </MotionConfig>
  );
}
