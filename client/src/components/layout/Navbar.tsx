import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Menu,
  X,
  Search,
  Phone,
  Globe,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Language } from '../../types';

export const SOCIAL_LINKS = [
  { name: 'Facebook', url: 'https://www.facebook.com/naitaSL', short: 'FB' },
  { name: 'YouTube', url: 'https://www.youtube.com/@naitaSL', short: 'YT' },
  { name: 'Instagram', url: 'https://www.instagram.com/naitasrilanka/', short: 'IG' },
  { name: 'TikTok', url: 'https://www.tiktok.com/@naitasrilanka', short: 'TT' },
  { name: 'X', url: 'https://x.com/sri_naita', short: 'X' },
];

export const Navbar: React.FC = () => {
  const { lang, setLang, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(`/courses?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const navItems = [
    { label: t('nav.home'), to: '/' },
    {
      label: t('nav.about'),
      to: '/about',
      children: [
        { label: t('nav.aboutOverview'), to: '/about' },
        { label: t('nav.board'), to: '/board-of-management' },
        { label: t('nav.management'), to: '/management' },
        { label: t('nav.rti'), to: '/rti' },
      ],
    },
    {
      label: t('nav.training'),
      to: '/training',
      children: [
        { label: t('nav.training'), to: '/training' },
        { label: t('nav.rpl'), to: '/rpl' },
        { label: t('nav.certValidation'), to: '/certificate-validation' },
      ],
    },
    { label: t('nav.courses'), to: '/courses' },
    { label: t('nav.institutions'), to: '/institutions' },
    {
      label: t('nav.news'),
      to: '/news',
      children: [
        { label: t('nav.news'), to: '/news' },
        { label: t('nav.downloads'), to: '/downloads' },
        { label: t('nav.careers'), to: '/careers' },
        { label: t('nav.trackStatus'), to: '/application-status' },
      ],
    },
    { label: t('nav.contact'), to: '/contact' },
  ];

  const langBtnClass = (code: Language) =>
    `px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
      lang === code
        ? 'bg-naita-gold text-naita-ink shadow-sm'
        : 'text-white/90 hover:bg-white/15'
    }`;

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-naita-border shadow-sm">
      {/* Sleek Organized Top Bar */}
      <div className="bg-gradient-to-r from-[#58111A] via-[#7A1B27] to-[#00558B] text-white text-xs">
        <div className="max-w-7xl mx-auto px-4 h-9 flex items-center justify-between gap-3 uppercase tracking-wide">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 font-semibold truncate">
              <ShieldCheck className="w-3.5 h-3.5 text-naita-gold shrink-0" />
              <span className="hidden md:inline truncate text-[11px]">{t('site.country')}</span>
              <span className="md:hidden text-[11px]">NAITA • SRI LANKA</span>
            </span>
            <a
              href="tel:0112888782"
              className="hidden sm:inline-flex items-center gap-1 text-[11px] text-white/90 hover:text-naita-gold transition shrink-0"
            >
              <Phone className="w-3 h-3 text-naita-gold" />
              <span>{t('top.hotline')}</span>
            </a>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1 bg-black/20 rounded-full p-0.5" role="group" aria-label="Language selector">
              <Globe className="w-3 h-3 text-naita-gold ml-1.5 mr-0.5 hidden sm:inline" />
              <button type="button" onClick={() => setLang('en')} className={langBtnClass('en')}>
                EN
              </button>
              <button type="button" onClick={() => setLang('si')} className={langBtnClass('si')}>
                සිංහල
              </button>
              <button type="button" onClick={() => setLang('ta')} className={langBtnClass('ta')}>
                தமிழ்
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
          {/* Official NAITA Logo — Uncropped */}
          <Link to="/" className="flex items-center shrink-0 py-1" aria-label="NAITA Home">
            <img
              src="/naita-assets/images/naita-logo.png"
              alt="National Apprentice and Industrial Training Authority (NAITA) Official Logo"
              className="h-10 sm:h-12 w-auto max-w-[200px] sm:max-w-none object-contain"
            />
          </Link>

          {/* Clean Single-Row Desktop Nav (Capitalized) */}
          <nav className="hidden lg:flex items-center gap-1 uppercase tracking-wide" aria-label="Main navigation">
            {navItems.map((item) =>
              item.children ? (
                <div
                  key={item.to}
                  className="relative"
                  onMouseEnter={() => setOpenDropdown(item.to)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    onClick={() => setOpenDropdown(openDropdown === item.to ? null : item.to)}
                    aria-expanded={openDropdown === item.to}
                    className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-extrabold uppercase tracking-wide text-naita-ink hover:text-naita-maroon rounded-lg hover:bg-naita-maroon-tint/70 transition whitespace-nowrap"
                  >
                    <span>{item.label}</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  {openDropdown === item.to && (
                    <div className="absolute left-0 top-full pt-1.5 w-64 z-50 animate-fade-up">
                      <div className="bg-white border border-naita-border rounded-xl shadow-xl py-2">
                        {item.children.map((sub) => (
                          <Link
                            key={sub.to}
                            to={sub.to}
                            onClick={() => setOpenDropdown(null)}
                            className="block px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-naita-ink hover:bg-naita-maroon-tint hover:text-naita-maroon transition"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `px-2.5 py-2 text-xs font-extrabold uppercase tracking-wide rounded-lg transition whitespace-nowrap ${
                      isActive
                        ? 'text-naita-maroon bg-naita-maroon-tint'
                        : 'text-naita-ink hover:text-naita-maroon hover:bg-naita-maroon-tint/70'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              )
            )}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search courses and resources"
              className="p-2.5 rounded-xl border border-naita-border bg-white text-naita-ink hover:border-naita-maroon hover:text-naita-maroon transition"
            >
              <Search className="w-4 h-4" />
            </button>

            <Link
              to="/register"
              className="btn-shimmer hidden sm:inline-flex items-center gap-1.5 bg-gradient-to-r from-naita-maroon to-naita-maroon-light text-white text-xs font-extrabold uppercase tracking-wide px-4 py-2.5 rounded-xl shadow-sm whitespace-nowrap"
            >
              <GraduationCap className="w-4 h-4 text-naita-gold" />
              <span>{t('top.applyNow')}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2.5 rounded-xl border border-naita-border bg-white text-naita-ink"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <form onSubmit={handleSearch} className="pb-4 pt-1 border-t border-naita-border animate-fade-up">
            <div className="flex gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses, districts, trades..."
                className="flex-1 px-4 py-2.5 text-sm border border-naita-border rounded-xl bg-white focus:border-naita-maroon focus:outline-none"
                autoFocus
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-naita-maroon text-white text-sm font-bold rounded-xl hover:bg-naita-maroon-dark transition"
              >
                {t('home.searchBtn')}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-naita-border bg-white max-h-[82vh] overflow-y-auto animate-fade-up">
          <div className="px-4 py-4 space-y-1.5">
            {navItems.map((item) => (
              <div key={item.to} className="border-b border-naita-border/50 pb-1.5">
                <Link
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="block py-2 text-sm font-bold text-naita-ink hover:text-naita-maroon"
                >
                  {item.label}
                </Link>
                {item.children && (
                  <div className="pl-4 grid grid-cols-1 gap-1 pb-1.5">
                    {item.children.map((sub) => (
                      <Link
                        key={sub.to}
                        to={sub.to}
                        onClick={() => setMobileOpen(false)}
                        className="block py-1 text-xs font-medium text-naita-muted hover:text-naita-maroon"
                      >
                        → {sub.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div className="pt-3 flex flex-col gap-2">
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center bg-naita-maroon text-white font-bold py-3 rounded-xl text-sm"
              >
                {t('top.applyNow')}
              </Link>
              <Link
                to="/application-status"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center border border-naita-border text-naita-ink font-semibold py-2.5 rounded-xl text-sm"
              >
                {t('nav.trackStatus')}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
