import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ChevronRight, Home } from 'lucide-react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { AiCareerAdvisor } from '../common/AiCareerAdvisor';
import { AdmissionsTicker, InteractiveCursorGlow, ScrollProgressBar } from '../common/InteractiveMotion';
import { useLanguage } from '../../i18n/LanguageContext';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface LayoutProps {
  children: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
}

export const Layout: React.FC<LayoutProps> = ({ children, breadcrumbs }) => {
  const { t } = useLanguage();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <ScrollProgressBar />
      <InteractiveCursorGlow />
      <a href="#main-content" className="skip-link">
        {t('a11y.skipToContent')}
      </a>
      <Navbar />
      <AdmissionsTicker />

      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="bg-white/90 backdrop-blur-sm border-b border-naita-border">
          <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-1.5 text-xs text-naita-muted overflow-x-auto">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-naita-maroon shrink-0">
              <Home className="w-3.5 h-3.5" />
              <span>{t('nav.home')}</span>
            </Link>
            {breadcrumbs.map((b, idx) => (
              <React.Fragment key={idx}>
                <ChevronRight className="w-3.5 h-3.5 shrink-0 text-stone-400" />
                {b.to ? (
                  <Link to={b.to} className="hover:text-naita-maroon whitespace-nowrap">
                    {b.label}
                  </Link>
                ) : (
                  <span className="font-semibold text-naita-ink whitespace-nowrap">{b.label}</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </nav>
      )}

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <Footer />

      <AiCareerAdvisor />

      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="fixed bottom-6 right-6 z-40 p-3.5 rounded-full bg-gradient-to-br from-naita-maroon via-rose-700 to-amber-600 text-white shadow-xl ring-2 ring-naita-gold/60 hover:scale-110 transition-all duration-200 cursor-pointer"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};
