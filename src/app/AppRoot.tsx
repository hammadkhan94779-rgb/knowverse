import React, { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { UserStateProvider } from './UserStateContext';
import { ToastProvider } from '../components/ui/ToastProvider';
import { Header } from '../components/layout/Header';
import { BottomNav } from '../components/layout/BottomNav';
import { Footer } from '../components/layout/Footer';
import { SearchModal } from '../components/search/SearchModal';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';

import { HomePage } from '../pages/HomePage';
import { UniversePage } from '../pages/UniversePage';
import { DomainsPage } from '../pages/DomainsPage';
import { DomainDetailPage } from '../pages/DomainDetailPage';
import { ConceptDetailPage } from '../pages/ConceptDetailPage';
import { PathsPage } from '../pages/PathsPage';
import { PathDetailPage } from '../pages/PathDetailPage';
import { TimelinePage } from '../pages/TimelinePage';
import { DiscoverPage } from '../pages/DiscoverPage';
import { SearchPage } from '../pages/SearchPage';
import { CollectionsPage } from '../pages/CollectionsPage';
import { AboutPage, PrivacyPage, SourcesPage, TermsPage } from '../pages/InfoPages';
import { NotFoundPage } from '../pages/NotFoundPage';

const AppShell: React.FC = () => {
  const location = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);
  const isUniverse = location.pathname === '/universe';

  // Scroll to top or hash anchor on navigation
  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  // Global keyboard shortcuts: Cmd/Ctrl+K or '/' opens search palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }
      if (e.key === '/' && !searchOpen) {
        const active = document.activeElement;
        const isTyping =
          active instanceof HTMLInputElement ||
          active instanceof HTMLTextAreaElement ||
          active instanceof HTMLSelectElement ||
          (active instanceof HTMLElement && active.isContentEditable);
        if (!isTyping) {
          e.preventDefault();
          setSearchOpen(true);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen]);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header onOpenSearch={() => setSearchOpen(true)} />

      <main
        id="main-content"
        className={isUniverse ? 'app-main--fullscreen' : 'app-main'}
        tabIndex={-1}
      >
        <ErrorBoundary fallbackTitle="This page encountered an unexpected error">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/universe" element={<UniversePage />} />
            <Route path="/domains" element={<DomainsPage />} />
            <Route path="/domains/:slug" element={<DomainDetailPage />} />
            <Route path="/concepts/:slug" element={<ConceptDetailPage />} />
            <Route path="/paths" element={<PathsPage />} />
            <Route path="/paths/:slug" element={<PathDetailPage />} />
            <Route path="/timeline" element={<TimelinePage />} />
            <Route path="/timeline/:slug" element={<TimelinePage />} />
            <Route path="/discover" element={<DiscoverPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/collections" element={<CollectionsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/sources" element={<SourcesPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/404" element={<NotFoundPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </ErrorBoundary>
      </main>

      <Footer hidden={isUniverse} />
      <BottomNav />
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
};

export const AppRoot: React.FC = () => (
  <MotionConfig reducedMotion="user">
    <UserStateProvider>
      <ToastProvider>
        <AppShell />
      </ToastProvider>
    </UserStateProvider>
  </MotionConfig>
);
