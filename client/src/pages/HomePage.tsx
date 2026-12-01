import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Award,
  Users,
  BookOpen,
  Building2,
  ArrowRight,
  CheckCircle2,
  Briefcase,
  Globe2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Play,
  ExternalLink,
  Megaphone,
  Quote,
  Sparkles,
  GraduationCap,
  Compass,
  Clock,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';
import { CourseCard } from '../components/common/CourseCard';
import { CountUpNumber, getSectorVisual } from '../components/common/SectorTheme';
import { InteractiveHeroCanvas, ScrollReveal, TiltCard } from '../components/common/InteractiveMotion';
import { getLocalizedFaq, getLocalizedNews, getLocalizedSectorName } from '../i18n/contentTranslations';
import { api } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';
import { SocialIcons } from '../components/common/SocialIcons';

const STUDENT_QUICK_PATHWAYS = [
  { label: 'After G.C.E. O/L', to: '/courses?nvq=both', color: 'bg-amber-400 text-naita-ink hover:bg-amber-300' },
  { label: 'After G.C.E. A/L (NVQ 4)', to: '/courses?nvq=nvq4', color: 'bg-white/15 text-white hover:bg-white/25 border border-white/30' },
  { label: 'ICT & Design', to: '/courses?category=8', color: 'bg-sky-500/25 text-white hover:bg-sky-500/40 border border-sky-300/40' },
  { label: 'Auto & Engineering', to: '/courses?category=1', color: 'bg-rose-500/25 text-white hover:bg-rose-500/40 border border-rose-300/40' },
  { label: 'Already Skilled? (NVQ-RPL)', to: '/rpl', color: 'bg-emerald-500/25 text-white hover:bg-emerald-500/40 border border-emerald-300/40' },
];

export const HomePage: React.FC = () => {
  const { lang, t } = useLanguage();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [searchQ, setSearchQ] = useState('');
  const [searchSector, setSearchSector] = useState('');
  const [searchNvq, setSearchNvq] = useState('all');
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [playVideo, setPlayVideo] = useState(false);
  const [heroVideoModal, setHeroVideoModal] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 320, y: 240 });

  useEffect(() => {
    api.getHome().then(setData).catch(console.error);
  }, []);

  const heroImages: string[] = data?.settings?.hero_content?.images_local?.map((i: any) => i.image) || [
    '/naita-assets/Training1.jpg',
  ];

  useEffect(() => {
    if (heroImages.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % heroImages.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroImages.length]);

  const stats = data?.settings?.dashboard_stats || {
    active_learners: 24476,
    total_courses: 142,
    proud_graduates: 17765,
    current_year: 2026,
  };
  const services: any[] = data?.settings?.services || [];
  const categories: any[] = data?.categories || [];
  const popularCourses: any[] = data?.popularCourses || [];
  const news: any[] = data?.news || [];
  const events: any[] = data?.events || [];
  const ads: any[] = data?.advertisements || [];
  const testimonials: any[] = data?.testimonials || [];
  const partners: any[] = data?.partners || [];
  const faqs: any[] = data?.faqs || [];

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQ.trim()) params.set('q', searchQ.trim());
    if (searchSector) params.set('category', searchSector);
    if (searchNvq !== 'all') params.set('nvq', searchNvq);
    navigate(`/courses?${params.toString()}`);
  };

  return (
    <Layout>
      <SeoHead
        title="NAITA — National Apprentice and Industrial Training Authority | Sri Lanka"
        canonicalPath="/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'GovernmentOrganization',
          name: 'National Apprentice and Industrial Training Authority (NAITA)',
          url: window.location.origin,
          logo: `${window.location.origin}/naita-assets/images/naita-logo.png`,
          telephone: '+94-11-288-8782',
          email: 'info@naita.gov.lk',
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'No. 971, Sri Jayewardenepura Mawatha, Welikada',
            addressLocality: 'Rajagiriya',
            addressCountry: 'LK',
          },
        }}
      />

      {/* 1. Vibrant Interactive Hero with Autoplay Video Reel, Darker High-Contrast Scrim & Cursor Spotlight */}
      <section
        className="relative bg-[#1A0307] text-white overflow-hidden"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
        }}
      >
        <div className="relative min-h-[540px] lg:min-h-[620px] flex items-center">
          {/* Autoplay Looping Background Video + Fallback Poster */}
          <video
            autoPlay
            muted
            loop
            playsInline
            poster={heroImages[slideIdx] || '/naita-assets/images/showcase-poster.jpg'}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-55 brightness-90 contrast-105"
          >
            <source src="/naita-assets/naita-hero-reel.mp4" type="video/mp4" />
          </video>
          {/* Darker Multi-Layer Gradient Scrim for Crystal-Clear Banner Text Readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#1A0306]/95 via-[#2E070E]/88 to-[#06223A]/72" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#160205]/85 via-transparent to-[#160205]/45" />
          {/* Interactive Mouse-Pointer Spotlight */}
          <div
            className="absolute inset-0 pointer-events-none z-[1] transition-opacity duration-300"
            style={{
              background: `radial-gradient(520px circle at ${mousePos.x}px ${mousePos.y}px, rgba(248, 176, 0, 0.20), transparent 60%)`,
            }}
          />
          {/* Interactive Particle Constellation */}
          <InteractiveHeroCanvas mousePos={mousePos} />

          <div className="relative z-10 max-w-7xl mx-auto px-4 py-14 lg:py-20 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 animate-fade-up">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-naita-gold to-amber-300 text-naita-ink text-xs font-extrabold mb-4 shadow-lg uppercase tracking-wide">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t('hero.badge')}</span>
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight mb-4 drop-shadow-[0_3px_12px_rgba(0,0,0,0.75)]">
                {t('hero.title')}
              </h1>
              <p className="text-base sm:text-lg text-white/95 leading-relaxed mb-6 max-w-2xl drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
                {t('hero.subtitle')}
              </p>

              {/* Primary CTAs */}
              <div className="flex flex-wrap gap-3 mb-7">
                <Link
                  to="/courses"
                  className="btn-shimmer inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-naita-gold hover:bg-amber-300 text-naita-ink font-extrabold text-sm shadow-lg"
                >
                  <span>{t('hero.ctaPrimary')}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/register"
                  className="btn-shimmer inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-naita-maroon hover:bg-naita-maroon-tint font-extrabold text-sm shadow-lg"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>{t('hero.ctaSecondary')}</span>
                </Link>
                <Link
                  to="/application-status"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-white/40 bg-black/30 hover:bg-black/45 text-white text-sm font-semibold backdrop-blur-sm transition"
                >
                  <span>{t('nav.trackStatus')}</span>
                </Link>
              </div>

              {/* 1-Click Student Quick Pathway Pills */}
              <div className="pt-4 border-t border-white/25">
                <p className="text-[11px] uppercase tracking-wider text-naita-gold font-extrabold mb-2.5 drop-shadow">
                  Quick Student Pathways — Start Here:
                </p>
                <div className="flex flex-wrap gap-2">
                  {STUDENT_QUICK_PATHWAYS.map((p) => (
                    <Link
                      key={p.label}
                      to={p.to}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 hover:-translate-y-0.5 shadow-sm ${p.color}`}
                    >
                      {p.label} →
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive Glassmorphic 3D Tilt Autoplaying Video Reel Card */}
            <div className="lg:col-span-4 hidden lg:block animate-fade-up">
              <TiltCard>
                <div className="rounded-2xl bg-black/50 backdrop-blur-md border border-naita-gold/35 p-4 shadow-2xl">
                  <div className="relative rounded-xl overflow-hidden aspect-video bg-black mb-3 group">
                    <video
                      autoPlay
                      muted
                      loop
                      playsInline
                      poster="/naita-assets/images/showcase-poster.jpg"
                      className="w-full h-full object-cover"
                    >
                      <source src="/naita-assets/naita-hero-reel.mp4" type="video/mp4" />
                    </video>
                    <button
                      type="button"
                      onClick={() => setHeroVideoModal(true)}
                      aria-label="Open Full NAITA Documentary Video"
                      className="absolute inset-0 flex flex-col items-center justify-center bg-black/25 hover:bg-black/15 transition opacity-90 group-hover:opacity-100 cursor-pointer"
                    >
                      <span className="w-12 h-12 rounded-full bg-naita-gold/95 text-naita-ink flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                      <span className="mt-2 px-3 py-1 rounded-full bg-black/75 text-white text-[11px] font-bold">
                        Watch Full Documentary
                      </span>
                    </button>
                  </div>
                  <p className="text-xs font-extrabold text-naita-gold uppercase tracking-wider">
                    Real Workshop &amp; Industry Experience
                  </p>
                  <p className="text-xs text-white/90 mt-1 leading-relaxed">
                    Explore National Institutes (AETI, IETI, IET, INHT) and 24 District Offices across Sri Lanka.
                  </p>
                </div>
              </TiltCard>
            </div>
          </div>

          {/* Slider Controls */}
          {heroImages.length > 1 && (
            <div className="absolute bottom-5 right-6 z-20 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSlideIdx((prev) => (prev - 1 + heroImages.length) % heroImages.length)}
                aria-label="Previous hero slide"
                className="p-2 rounded-full bg-black/45 hover:bg-black/70 text-white border border-white/25 backdrop-blur-sm transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex gap-1.5">
                {heroImages.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSlideIdx(i)}
                    aria-label={`Slide ${i + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      slideIdx === i ? 'w-7 bg-naita-gold' : 'w-2 bg-white/50 hover:bg-white/80'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSlideIdx((prev) => (prev + 1) % heroImages.length)}
                aria-label="Next hero slide"
                className="p-2 rounded-full bg-black/45 hover:bg-black/70 text-white border border-white/25 backdrop-blur-sm transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </section>

      {heroVideoModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setHeroVideoModal(false)}
        >
          <div
            className="w-full max-w-4xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/20"
            onClick={(e) => e.stopPropagation()}
          >
            <iframe
              className="w-full h-full"
              src="https://www.youtube.com/embed/tXtwmSuvKMY?autoplay=1&rel=0"
              title="NAITA Official Training Showcase"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {/* 2. Vibrant Animated Institutional Statistics Bar */}
      <section className="bg-white/75 backdrop-blur-sm border-b border-naita-border">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="institutional-card p-4 flex items-center gap-4 border-l-4 border-l-naita-maroon">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-naita-maroon to-rose-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-naita-ink">
                  <CountUpNumber target={Number(stats.active_learners)} />
                </p>
                <p className="text-xs font-semibold text-naita-muted">{t('stats.activeLearners')}</p>
              </div>
            </div>

            <div className="institutional-card p-4 flex items-center gap-4 border-l-4 border-l-naita-gold">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-naita-gold to-orange-500 text-naita-ink flex items-center justify-center shrink-0 shadow-sm">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-naita-ink">
                  <CountUpNumber target={Number(stats.total_courses)} />
                </p>
                <p className="text-xs font-semibold text-naita-muted">{t('stats.totalCourses')}</p>
              </div>
            </div>

            <div className="institutional-card p-4 flex items-center gap-4 border-l-4 border-l-emerald-600">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-naita-ink">
                  <CountUpNumber target={Number(stats.proud_graduates)} />
                </p>
                <p className="text-xs font-semibold text-naita-muted">{t('stats.proudGraduates')}</p>
              </div>
            </div>

            <div className="institutional-card p-4 flex items-center gap-4 border-l-4 border-l-naita-blue">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-naita-blue to-cyan-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-naita-ink">
                  <CountUpNumber target={29} />
                </p>
                <p className="text-xs font-semibold text-naita-muted">{t('stats.districtNetwork')}</p>
              </div>
            </div>
          </div>
          <p className="text-[11px] text-naita-muted mt-3 text-center">{t('stats.verifiedNote')}</p>
        </div>
      </section>

      {/* 3. Course Search Panel + Student Career Roadmap */}
      <section className="max-w-7xl mx-auto px-4 py-12 space-y-10">
        <div className="bg-gradient-to-br from-white via-white to-naita-gold-tint/50 border-2 border-naita-maroon/15 rounded-2xl p-6 sm:p-8 shadow-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-naita-maroon">
                <Compass className="w-4 h-4 text-naita-gold-dark" /> Instant Course Finder
              </span>
              <h2 className="text-2xl font-extrabold text-naita-ink mt-0.5">{t('home.searchTitle')}</h2>
              <p className="text-sm text-naita-muted mt-1">{t('home.searchSubtitle')}</p>
            </div>
            <Link
              to="/courses"
              className="text-xs font-bold text-naita-maroon hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>Browse All Courses</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <form onSubmit={handleHeroSearch} className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-2 relative">
              <Search className="w-4 h-4 text-naita-maroon absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Type a dream career: e.g., Mechanic, Cookery, ICT, Solar, Beautician..."
                className="w-full pl-10 pr-4 py-3 text-sm border border-naita-border rounded-xl bg-naita-surface focus:bg-white focus:border-naita-maroon focus:outline-none transition"
              />
            </div>
            <select
              value={searchSector}
              onChange={(e) => setSearchSector(e.target.value)}
              aria-label="Filter by industry sector"
              className="px-3.5 py-3 text-sm border border-naita-border rounded-xl bg-naita-surface focus:bg-white focus:border-naita-maroon focus:outline-none transition"
            >
              <option value="">All 11 Industry Sectors</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {getLocalizedSectorName(cat, lang)}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <select
                value={searchNvq}
                onChange={(e) => setSearchNvq(e.target.value)}
                aria-label="Filter by NVQ level"
                className="flex-1 px-3 py-3 text-sm border border-naita-border rounded-xl bg-naita-surface focus:bg-white focus:border-naita-maroon focus:outline-none transition"
              >
                <option value="all">All NVQ Levels</option>
                <option value="nvq3">NVQ Level 3</option>
                <option value="nvq4">NVQ Level 4</option>
                <option value="both">NVQ 3 & 4</option>
              </select>
              <button
                type="submit"
                className="btn-shimmer px-5 py-3 rounded-xl bg-naita-maroon hover:bg-naita-maroon-dark text-white text-sm font-bold shrink-0"
              >
                {t('home.searchBtn')}
              </button>
            </div>
          </form>
        </div>

        {/* Student-Friendly 4-Step Journey Roadmap */}
        <div className="rounded-2xl bg-gradient-to-r from-[#87212E] via-[#63151F] to-[#0068A8] text-white p-6 sm:p-8 shadow-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-naita-gold">
                STUDENT ROADMAP
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold mt-0.5">
                Start Your NVQ Technical Career in 4 Simple Steps
              </h2>
            </div>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-naita-gold text-naita-ink text-xs font-extrabold hover:bg-amber-300 transition shrink-0"
            >
              <span>Apply Online Today</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { step: '01', title: 'Choose Your Trade', desc: 'Explore courses by interest, district, or after-O/L & A/L qualification.', link: '/courses' },
              { step: '02', title: 'Apply in 3 Minutes', desc: 'Submit your online form with documents and get an instant Reference ID.', link: '/register' },
              { step: '03', title: 'Hands-On OJT Training', desc: 'Learn inside National Institutes and real partner industries island-wide.', link: '/training' },
              { step: '04', title: 'NVQ Certification & Career', desc: 'Graduate with TVEC-accredited NVQ Level 3/4 credentials for local & global jobs.', link: '/careers' },
            ].map((item) => (
              <Link
                key={item.step}
                to={item.link}
                className="group p-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-sm transition-all duration-200 hover:-translate-y-1"
              >
                <span className="inline-block px-2.5 py-0.5 rounded-md bg-naita-gold text-naita-ink font-mono text-xs font-extrabold mb-2">
                  STEP {item.step}
                </span>
                <h3 className="text-sm font-bold mb-1 group-hover:text-naita-gold transition">
                  {item.title}
                </h3>
                <p className="text-xs text-white/85 leading-relaxed">{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Colourful Industry Sectors Grid */}
      <ScrollReveal>
      <section className="max-w-7xl mx-auto px-4 pb-14">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-naita-ink">{t('home.sectorsTitle')}</h2>
            <p className="text-sm text-naita-muted mt-1">
              Pick an industry sector below to discover practical programmes suited to your strengths
            </p>
          </div>
          <Link to="/courses" className="text-sm font-bold text-naita-maroon hover:underline inline-flex items-center gap-1 shrink-0">
            <span>View Full Catalogue</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const visual = getSectorVisual(cat.name || cat.id);
            const IconComp = visual.icon;
            return (
              <Link
                key={cat.id}
                to={`/courses?category=${cat.id}`}
                className={`institutional-card overflow-hidden flex flex-col justify-between group ${visual.glowHover}`}
              >
                <div className={`h-1.5 w-full bg-gradient-to-r ${visual.topBorder}`} />
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className={`w-10 h-10 rounded-xl ${visual.badgeBg} ${visual.badgeText} flex items-center justify-center mb-3 transition-transform duration-300 group-hover:scale-110`}>
                      <IconComp className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm font-bold text-naita-ink group-hover:text-naita-maroon transition">
                      {getLocalizedSectorName(cat, lang)}
                    </h3>
                    <p className="text-xs text-naita-muted mt-1.5 line-clamp-2">
                      {(lang === 'si' && cat.description_si) || cat.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-2.5 border-t border-naita-border/60 flex items-center justify-between text-xs font-bold text-naita-maroon">
                    <span>Explore Courses</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
      </ScrollReveal>

      {/* 5. Popular Courses */}
      <ScrollReveal>
      <section className="bg-white/65 backdrop-blur-sm border-y border-naita-border py-14">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-naita-maroon">
                Top Student Choices
              </span>
              <h2 className="text-2xl font-extrabold text-naita-ink mt-0.5">{t('home.popularTitle')}</h2>
              <p className="text-sm text-naita-muted mt-1">
                High-demand NVQ accredited trades with island-wide apprenticeship placements
              </p>
            </div>
            <Link
              to="/courses"
              className="btn-shimmer px-5 py-2.5 rounded-xl bg-naita-maroon text-white text-sm font-bold hover:bg-naita-maroon-dark shrink-0"
            >
              View All 21 Courses →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularCourses.slice(0, 8).map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* 6. Current Admissions, Notices & Quick Online Registration */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-extrabold text-naita-ink flex items-center gap-2">
                <Megaphone className="w-6 h-6 text-naita-maroon" />
                <span>{t('home.admissionsTitle')}</span>
              </h2>
              <Link to="/news?type=AN" className="text-sm font-bold text-naita-maroon hover:underline">
                All Notices →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ads.map((ad) => (
                <a
                  key={ad.id}
                  href={ad.title.toLowerCase().includes('registration') ? '/register' : ad.link_url}
                  target={ad.title.toLowerCase().includes('registration') ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  className="institutional-card overflow-hidden flex flex-col group"
                >
                  <div className="h-44 bg-stone-100 overflow-hidden">
                    <img
                      src={ad.image_url}
                      alt={ad.title}
                      className="w-full h-full object-contain bg-white p-1 group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between gap-2 border-t border-naita-border">
                    <span className="text-sm font-bold text-naita-ink group-hover:text-naita-maroon line-clamp-2">
                      {ad.title}
                    </span>
                    <ExternalLink className="w-4 h-4 text-naita-maroon shrink-0" />
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Online Registration Quick Access Card */}
          <div className="bg-gradient-to-br from-naita-maroon via-naita-maroon-dark to-[#450D14] text-white rounded-2xl p-6 sm:p-7 shadow-xl border border-naita-gold/30">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-naita-gold text-naita-ink text-[11px] font-extrabold mb-3">
              <Clock className="w-3.5 h-3.5" /> 2026–2027 ADMISSIONS OPEN
            </span>
            <h3 className="text-xl font-extrabold mb-2">Online Course Registration</h3>
            <p className="text-sm text-white/90 leading-relaxed mb-5">
              Apply directly to NAITA National Training Institutes or District Offices across all 25 districts and receive an instant tracking reference number.
            </p>
            <ul className="space-y-2.5 text-xs text-white/90 mb-6">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-naita-gold shrink-0" /> Step-by-step district & centre selection</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-naita-gold shrink-0" /> Secure supporting document upload</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-naita-gold shrink-0" /> Real-time application status tracking</li>
            </ul>
            <div className="space-y-2.5">
              <Link
                to="/register"
                className="btn-shimmer block w-full text-center py-3.5 rounded-xl bg-naita-gold hover:bg-amber-300 text-naita-ink font-extrabold text-sm"
              >
                Start Online Application →
              </Link>
              <Link
                to="/application-status"
                className="block w-full text-center py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm transition"
              >
                Track Existing Application
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Official NAITA Training Methodologies */}
      <section className="bg-white/65 backdrop-blur-sm border-y border-naita-border py-14">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-extrabold text-naita-ink">{t('home.methodsTitle')}</h2>
              <p className="text-sm text-naita-muted mt-1">
                Dual enterprise-based & institutional training frameworks accredited under TVEC
              </p>
            </div>
            <Link to="/training" className="text-sm font-bold text-naita-maroon hover:underline inline-flex items-center gap-1">
              <span>Explore All Methodologies & NVQ-RPL</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.map((srv, idx) => (
              <div key={srv.id} className="institutional-card p-5 bg-naita-surface">
                <span className="inline-block text-xs font-mono font-extrabold text-white bg-gradient-to-r from-naita-maroon to-naita-maroon-light px-2.5 py-0.5 rounded-md mb-2.5">
                  0{idx + 1}
                </span>
                <h3 className="text-base font-bold text-naita-ink mb-2">{srv.title}</h3>
                <p className="text-sm text-naita-muted leading-relaxed line-clamp-4">{srv.description}</p>
              </div>
            ))}
            <div className="institutional-card p-5 border-2 border-dashed border-naita-gold bg-gradient-to-br from-naita-gold-tint/70 to-white flex flex-col justify-between">
              <div>
                <span className="inline-block text-xs font-extrabold text-naita-maroon bg-naita-gold px-2.5 py-0.5 rounded-md mb-2.5">
                  SKILL CERTIFICATION
                </span>
                <h3 className="text-base font-bold text-naita-ink mb-2">
                  Recognition of Prior Learning (NVQ-RPL) & National Trade Tests
                </h3>
                <p className="text-sm text-naita-muted leading-relaxed">
                  Already experienced in a trade? Convert workplace competencies into nationally & internationally recognized NVQ certificates.
                </p>
              </div>
              <Link to="/rpl" className="mt-4 inline-flex items-center gap-1 text-sm font-extrabold text-naita-maroon hover:underline">
                <span>Learn About NVQ-RPL</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. National Institutes, District Network & Career Pathways */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="institutional-card p-6 sm:p-8 flex flex-col justify-between border-t-4 border-t-naita-maroon">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-naita-maroon">Island-Wide Network</span>
              <h2 className="text-2xl font-extrabold text-naita-ink mt-1 mb-3">{t('home.institutesTitle')}</h2>
              <p className="text-sm text-naita-muted leading-relaxed mb-5">
                Access specialized engineering and healthcare training at NAITA’s 4 flagship National Training Institutes alongside our island-wide District Offices.
              </p>
              <div className="grid grid-cols-2 gap-2.5 mb-6 text-xs">
                <div className="p-3 rounded-xl bg-naita-maroon-tint/50 border border-naita-maroon/15 font-bold text-naita-ink">AETI — Orugodawatta</div>
                <div className="p-3 rounded-xl bg-naita-gold-tint/60 border border-naita-gold/30 font-bold text-naita-ink">IETI — Katubedda, Moratuwa</div>
                <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 font-bold text-naita-ink">IET — Katunayake</div>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 font-bold text-naita-ink">INHT — Orugodawatta</div>
              </div>
            </div>
            <Link to="/institutions" className="inline-flex items-center gap-2 text-sm font-extrabold text-naita-maroon hover:underline">
              <span>Explore Interactive Sri Lanka Map & Directory</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="institutional-card p-6 sm:p-8 flex flex-col justify-between border-t-4 border-t-naita-blue">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-naita-blue">Career Development</span>
              <h2 className="text-2xl font-extrabold text-naita-ink mt-1 mb-3">{t('home.careersTitle')}</h2>
              <p className="text-sm text-naita-muted leading-relaxed mb-5">
                NAITA apprentices receive hands-on industrial exposure, stipends during enterprise placements where applicable, and NVQ certification valued across Sri Lankan and international labour markets.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                <div className="p-3.5 rounded-xl bg-naita-surface border border-naita-border">
                  <Briefcase className="w-4 h-4 text-naita-maroon mb-1.5" />
                  <p className="text-xs font-bold text-naita-ink">Local Industry & Entrepreneurship</p>
                  <p className="text-[11px] text-naita-muted mt-0.5">Direct employment in partner enterprises & self-employment pathways.</p>
                </div>
                <div className="p-3.5 rounded-xl bg-naita-surface border border-naita-border">
                  <Globe2 className="w-4 h-4 text-naita-blue mb-1.5" />
                  <p className="text-xs font-bold text-naita-ink">International Skill Recognition</p>
                  <p className="text-[11px] text-naita-muted mt-0.5">NVQ competency alignment for overseas technical careers.</p>
                </div>
              </div>
            </div>
            <Link to="/careers" className="inline-flex items-center gap-2 text-sm font-extrabold text-naita-maroon hover:underline">
              <span>View Career Guidance & Verified Vacancies</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 9. Latest News & Events */}
      <section className="bg-white/65 backdrop-blur-sm border-y border-naita-border py-14">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl font-extrabold text-naita-ink">{t('home.newsTitle')}</h2>
              <p className="text-sm text-naita-muted mt-1">
                Official announcements, recruitment notices, MOU signings, and training events
              </p>
            </div>
            <Link to="/news" className="text-sm font-bold text-naita-maroon hover:underline inline-flex items-center gap-1">
              <span>News & Media Centre</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {news.slice(0, 3).map((post) => {
              const locPost = getLocalizedNews(post, lang);
              return (
                <article key={post.id} className="institutional-card overflow-hidden flex flex-col group">
                  <div className="h-48 bg-stone-200 overflow-hidden">
                    <img
                      src={post.featured_image || '/naita-assets/Training1.jpg'}
                      alt={locPost.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = '/naita-assets/Training1.jpg';
                      }}
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-naita-maroon mb-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-naita-maroon-tint">{post.category_name}</span>
                      <span className="text-naita-muted flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(post.published_date).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-naita-ink mb-2 line-clamp-2">
                      <Link to={`/news/${post.slug}`} className="hover:text-naita-maroon transition">
                        {locPost.title}
                      </Link>
                    </h3>
                    <p className="text-xs text-naita-muted line-clamp-3 mb-4">{locPost.summary}</p>
                    <Link to={`/news/${post.slug}`} className="mt-auto text-xs font-bold text-naita-maroon hover:underline inline-flex items-center gap-1">
                      <span>Read Full Article</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {events.length > 0 && (
            <div>
              <h3 className="text-lg font-extrabold text-naita-ink mb-4">Recent Institutional Event Highlights</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {events.slice(0, 6).map((ev) => (
                  <Link
                    key={ev.id}
                    to="/news?tab=events"
                    className="group relative rounded-xl overflow-hidden aspect-[4/3] bg-stone-200 border border-naita-border shadow-sm"
                  >
                    <img
                      src={ev.image_url}
                      alt={ev.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-2.5">
                      <p className="text-[11px] font-bold text-white line-clamp-1">{ev.title}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 10. Student Success Stories & YouTube Video */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          <div>
            <h2 className="text-2xl font-extrabold text-naita-ink mb-6">{t('home.testimonialsTitle')}</h2>
            <div className="space-y-4">
              {testimonials.slice(0, 3).map((item) => (
                <div key={item.id} className="institutional-card p-5 flex gap-4 border-l-4 border-l-naita-gold">
                  <img
                    src={item.avatar_url || '/naita-assets/images/default-avatar.jpg'}
                    alt={item.name}
                    className="w-14 h-14 rounded-full object-cover border-2 border-naita-gold shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Quote className="w-4 h-4 text-naita-gold-dark shrink-0" />
                      <h3 className="text-sm font-bold text-naita-ink">{item.name}</h3>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-naita-maroon-tint text-naita-maroon font-semibold">
                        {item.role}
                      </span>
                    </div>
                    <p className="text-xs text-naita-muted leading-relaxed line-clamp-4">{item.quote}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-naita-ink mb-6">{t('home.videoTitle')}</h2>
            <div className="institutional-card overflow-hidden">
              <div className="relative aspect-video bg-stone-900">
                {playVideo ? (
                  <iframe
                    className="w-full h-full"
                    src="https://www.youtube.com/embed/tXtwmSuvKMY?autoplay=1&rel=0"
                    title="Discover NAITA Official Video"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="relative w-full h-full flex items-center justify-center group">
                    <img
                      src="/naita-assets/images/showcase-poster.jpg"
                      alt="Discover NAITA Impact Video"
                      className="w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-700"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = '/naita-assets/Training1.jpg';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setPlayVideo(true)}
                      aria-label="Play NAITA institutional video"
                      className="btn-shimmer absolute flex items-center gap-3 px-6 py-3.5 rounded-full bg-naita-maroon hover:bg-naita-maroon-dark text-white font-bold text-sm shadow-2xl border-2 border-naita-gold/60"
                    >
                      <Play className="w-5 h-5 fill-current text-naita-gold" />
                      <span>Watch NAITA Official Documentary</span>
                    </button>
                  </div>
                )}
              </div>
              <div className="p-5 flex flex-wrap items-center justify-between gap-3 bg-white">
                <p className="text-xs font-semibold text-naita-muted">Follow official NAITA Sri Lanka channels:</p>
                <SocialIcons size="md" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 11. Partners & FAQs */}
      <section className="bg-white/70 backdrop-blur-sm border-t border-naita-border py-14">
        <div className="max-w-7xl mx-auto px-4 space-y-12">
          <div>
            <h2 className="text-xl font-extrabold text-naita-ink text-center mb-6">{t('home.partnersTitle')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {partners.map((p) => (
                <a
                  key={p.id}
                  href={p.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="institutional-card p-5 flex items-center gap-4"
                >
                  <img src={p.logo_url} alt={p.name} className="w-14 h-14 object-contain shrink-0" />
                  <div>
                    <h3 className="text-sm font-bold text-naita-ink">{p.name}</h3>
                    <p className="text-xs text-naita-muted">{p.description}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>

          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-extrabold text-naita-ink text-center mb-6">{t('home.faqTitle')}</h2>
            <div className="space-y-2.5">
              {faqs.map((faq) => {
                const isOpen = openFaq === faq.id;
                const locFaq = getLocalizedFaq(faq, lang);
                return (
                  <div key={faq.id} className="border border-naita-border rounded-xl bg-naita-surface overflow-hidden transition-colors">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                      aria-expanded={isOpen}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm text-naita-ink hover:text-naita-maroon transition"
                    >
                      <span>{locFaq.question}</span>
                      <ChevronDown className={`w-4 h-4 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-naita-maroon' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-naita-muted whitespace-pre-line border-t border-naita-border/50 pt-3 bg-white animate-fade-up">
                        {locFaq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};
