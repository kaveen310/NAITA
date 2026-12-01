import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Download,
  Scale,
  ShieldCheck,
  Target,
  Compass,
  Sparkles,
  Calendar,
  Search,
  CheckCircle2,
  ArrowRight,
  Building2,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';
import { ScrollReveal, TiltCard } from '../components/common/InteractiveMotion';
import { api } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';

const POWERS_OF_AUTHORITY = [
  'Conduct National Trade Tests in those fields that have been approved by the Minister.',
  'The training and control of training of instructors in respect of vocational training.',
  'Provision of in-plant training for all tertiary level educational institutes.',
  'Preparation of schemes of training for in-plant training.',
  'Implement such measures as are approved by the Minister for the development of the training capacity of training establishments.',
  'Establish and manage, with the approval of the Minister, any institute or centre for vocational training.',
  'Advise the Minister on any matter when so directed by the Minister.',
  'Determine different categories of trainees, including apprentices.',
  'Do all such other things which, in the opinion of the Authority, are necessary to facilitate the proper carrying out of its objects or duties.',
];

const QUALITY_PILLARS = [
  'We are committed to comply with applicable national/international legal and other requirements, to initiate innovation towards the betterment and sustainability of the various industries and to continually improve the effectiveness of our quality management system.',
  'As a team of NAITA, we are striving to meet the goals of the government of Sri Lanka by providing competent and confident professional workforce to meet the industrial requirement and standards with the utilization of minimal physical and competent human resources towards the journey of becoming a national icon in the field of technical and vocational training.',
];

const HERITAGE_MILESTONES = [
  {
    year: '1971',
    title: 'National Apprenticeship Board (NAB)',
    badgeColor: 'bg-naita-maroon text-white',
    borderColor: 'border-l-naita-maroon',
    summary:
      'Institutionalized structured industrial apprenticeship in Sri Lanka under Act No. 49 of 1971 to bridge formal schooling and workplace technical trades.',
    highlight: 'Founded Sri Lanka’s nationwide industrial apprenticeship system.',
  },
  {
    year: '1990',
    title: 'Tertiary & Vocational Education Act No. 20',
    badgeColor: 'bg-naita-gold text-naita-ink',
    borderColor: 'border-l-naita-gold',
    summary:
      'Transformed NAB into NAITA, granting expanded statutory authority for national trade testing, instructor training, enterprise-based apprenticeships, and specialized training institutes.',
    highlight: 'Established NAITA with autonomous statutory powers island-wide.',
  },
  {
    year: '2016+',
    title: 'NVQ & RPL National Expansion',
    badgeColor: 'bg-naita-blue text-white',
    borderColor: 'border-l-naita-blue',
    summary:
      'Delivering competency-based training and Recognition of Prior Learning (NVQ-RPL) under TVEC standards across all 25 districts and 4 specialized National Institutes.',
    highlight: 'Certified tens of thousands of skilled artisans to NVQ Levels 3–7.',
  },
  {
    year: '2026',
    title: 'Digital Transformation & Industry 4.0',
    badgeColor: 'bg-emerald-600 text-white',
    borderColor: 'border-l-emerald-600',
    summary:
      'Modernizing vocational admissions, real-time AI career guidance, digital certificate validation, and hybrid industrial skills training across Sri Lanka.',
    highlight: 'Unified multilingual digital services across EN / සිංහල / தமிழ்.',
  },
];

const CORE_VALUES = [
  {
    title: 'Industry Relevance',
    desc: 'Training directly aligned with Sri Lankan and global workplace standards across 11 sectors.',
    accent: 'from-rose-600 to-naita-maroon',
    badge: '01',
  },
  {
    title: 'Quality & NVQ Integrity',
    desc: 'Strict adherence to TVEC competency assessment and ISO-aligned certification protocols.',
    accent: 'from-amber-500 to-orange-600',
    badge: '02',
  },
  {
    title: 'Inclusive Access',
    desc: 'Island-wide reach across all 9 provinces and 25 districts for diverse youth abilities.',
    accent: 'from-sky-500 to-naita-blue',
    badge: '03',
  },
  {
    title: 'Public Accountability',
    desc: 'Transparent statutory governance under TVEC Act No. 20 of 1990 and the RTI framework.',
    accent: 'from-emerald-500 to-teal-700',
    badge: '04',
  },
];

export const AboutPage: React.FC = () => {
  const { t } = useLanguage();
  const [aboutData, setAboutData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'mandate' | 'quality'>('overview');
  const [activeEra, setActiveEra] = useState('1971');
  const [mandateFilter, setMandateFilter] = useState('');

  useEffect(() => {
    api.getAbout().then(setAboutData).catch(console.error);
  }, []);

  const objectives: any[] = aboutData?.settings?.objectives || [];
  const activeQualityPolicy: string = aboutData?.settings?.quality_policy?.content || '';
  const annualReports: any[] = aboutData?.annualReports || [];

  const currentMilestone =
    HERITAGE_MILESTONES.find((m) => m.year === activeEra) || HERITAGE_MILESTONES[0];

  const filteredObjectives = useMemo(() => {
    const q = mandateFilter.trim().toLowerCase();
    if (!q) return objectives;
    return objectives.filter((o) => String(o.description || '').toLowerCase().includes(q));
  }, [objectives, mandateFilter]);

  const filteredPowers = useMemo(() => {
    const q = mandateFilter.trim().toLowerCase();
    if (!q) return POWERS_OF_AUTHORITY;
    return POWERS_OF_AUTHORITY.filter((p) => p.toLowerCase().includes(q));
  }, [mandateFilter]);

  return (
    <Layout breadcrumbs={[{ label: t('nav.about') }]}>
      <SeoHead
        title="About NAITA — Overview, History, Statutory Mandate & Quality Policy"
        description="Learn about the National Apprentice and Industrial Training Authority (NAITA), established under TVEC Act No. 20 of 1990 succeeding NAB (1971)."
        canonicalPath="/about"
      />

      {/* Vibrant Gradient Institutional Header with Ambient Floating Orbs & Uncropped Logos */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#520C15] via-naita-maroon to-[#00558B] gradient-animate text-white py-12 sm:py-16">
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-naita-gold/20 blur-3xl animate-float-slow pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-sky-400/20 blur-3xl animate-float-slow pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div className="lg:col-span-2 animate-fade-up">
            <div className="inline-flex items-center gap-3 bg-white rounded-2xl px-5 py-3 shadow-xl mb-5 max-w-full ring-2 ring-naita-gold/50">
              <img
                src="/naita-assets/images/naita-logo.png"
                alt="NAITA Official Logo"
                className="h-11 sm:h-14 w-auto object-contain"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-naita-gold text-naita-ink text-xs font-extrabold uppercase tracking-wider shadow">
                <Sparkles className="w-3.5 h-3.5" /> Est. 1971 (NAB) • Act No. 20 of 1990
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3 drop-shadow">
              {t('about.title')}
            </h1>
            <p className="text-sm sm:text-base text-white/95 leading-relaxed max-w-2xl">
              {t('about.intro')}
            </p>
          </div>

          <TiltCard>
            <div className="bg-white/15 border border-white/25 backdrop-blur-md rounded-2xl p-6 space-y-3 text-sm shadow-2xl">
              <div className="flex items-center gap-3.5 pb-3.5 border-b border-white/20">
                <div className="w-16 h-16 rounded-2xl bg-white p-1.5 shadow-md shrink-0 flex items-center justify-center">
                  <img
                    src="/naita-assets/images/naita-emblem.jpg"
                    alt="NAITA Official Circular Emblem"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <p className="font-extrabold text-naita-gold text-xs uppercase tracking-wider">
                    Governance &amp; Oversight
                  </p>
                  <p className="text-xs text-white/90 font-semibold mt-0.5">
                    TVEC Act No. 20 of 1990
                  </p>
                </div>
              </div>
              <Link to="/board-of-management" className="flex items-center justify-between hover:text-naita-gold transition py-0.5 font-semibold">
                <span>{t('nav.board')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link to="/management" className="flex items-center justify-between hover:text-naita-gold transition py-0.5 font-semibold">
                <span>{t('nav.management')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link to="/institutions" className="flex items-center justify-between hover:text-naita-gold transition py-0.5 font-semibold">
                <span>{t('nav.institutions')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link to="/rti" className="flex items-center justify-between hover:text-naita-gold transition py-0.5 font-semibold">
                <span>{t('nav.rti')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </TiltCard>
        </div>
      </section>

      {/* Interactive Colorful Section Tabs */}
      <div className="max-w-7xl mx-auto px-4 pt-8">
        <div className="inline-flex flex-wrap gap-2 bg-white/90 backdrop-blur-md p-2 rounded-2xl border border-naita-border shadow-md">
          {[
            ['overview', 'Overview, Vision & History', Compass],
            ['mandate', 'Statutory Objectives & Powers', Scale],
            ['quality', 'Quality Policy & Annual Reports', ShieldCheck],
          ].map(([key, label, Icon]: any) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === key
                  ? 'bg-gradient-to-r from-naita-maroon to-rose-700 text-white shadow-md scale-[1.02]'
                  : 'text-naita-ink hover:bg-naita-maroon-tint/70'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="max-w-7xl mx-auto px-4 py-10 space-y-12 animate-fade-up">
          {/* Interactive History & Legal Framework with UNCROPPED Official Crest Showcase */}
          <ScrollReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center institutional-card p-6 sm:p-8 border-t-4 border-t-naita-maroon">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-2xl sm:text-3xl font-extrabold gradient-text-brand">
                    History &amp; Legal Framework
                  </h2>
                  <span className="px-3 py-1 rounded-full bg-naita-gold/25 border border-naita-gold/60 text-xs font-bold text-naita-maroon inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" /> Interactive Timeline
                  </span>
                </div>
                <p className="text-xs text-naita-muted">
                  Click any historical milestone below to explore NAITA&apos;s institutional evolution from 1971 to today.
                </p>

                <div className="space-y-3 text-sm leading-relaxed">
                  {HERITAGE_MILESTONES.map((item) => {
                    const selected = activeEra === item.year;
                    return (
                      <button
                        key={item.year}
                        type="button"
                        onClick={() => setActiveEra(item.year)}
                        className={`w-full text-left p-4 rounded-xl border-l-4 ${item.borderColor} transition-all cursor-pointer ${
                          selected
                            ? 'bg-gradient-to-r from-amber-50/90 via-white to-sky-50/70 border border-naita-gold/60 shadow-md translate-x-1'
                            : 'bg-naita-surface/80 border border-transparent hover:border-naita-border hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 mb-1">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${item.badgeColor}`}>
                            {item.year}
                          </span>
                          <strong className="text-naita-ink">{item.title}</strong>
                        </div>
                        <p className="text-xs sm:text-sm text-naita-muted">{item.summary}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Uncropped Official Emblem & Institutional Identity Showcase */}
              <div className="lg:col-span-5">
                <TiltCard>
                  <div className="rounded-2xl bg-gradient-to-br from-[#4D0B14] via-naita-maroon-dark to-[#04365C] p-6 text-white shadow-xl border border-naita-gold/40 space-y-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-naita-gold text-naita-ink text-xs font-extrabold uppercase">
                        Official Crest • Era {currentMilestone.year}
                      </span>
                      <span className="text-[11px] text-white/80 font-semibold">Sri Lanka Govt. Authority</span>
                    </div>

                    {/* Zero-Crop Centered Emblem & Logo Frame */}
                    <div className="bg-white rounded-2xl p-5 shadow-inner flex flex-col items-center justify-center gap-4 border-2 border-naita-gold/30">
                      <img
                        src="/naita-assets/images/naita-emblem.jpg"
                        alt="NAITA Official Circular Emblem — Uncropped"
                        className="w-40 h-40 sm:w-44 sm:h-44 object-contain"
                      />
                      <div className="w-full pt-3 border-t border-stone-200 flex items-center justify-center">
                        <img
                          src="/naita-assets/images/naita-logo.png"
                          alt="National Apprentice and Industrial Training Authority Logo"
                          className="h-10 sm:h-12 w-auto max-w-full object-contain"
                        />
                      </div>
                    </div>

                    <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/15 space-y-1.5">
                      <p className="text-xs font-extrabold text-naita-gold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{currentMilestone.title}</span>
                      </p>
                      <p className="text-xs text-white/90 leading-relaxed">{currentMilestone.highlight}</p>
                    </div>
                  </div>
                </TiltCard>
              </div>
            </div>
          </ScrollReveal>

          {/* Vision & Mission with Interactive 3D Tilt */}
          <ScrollReveal>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <TiltCard>
                <div className="institutional-card border-t-4 border-t-naita-maroon p-7 h-full bg-gradient-to-br from-white via-white to-rose-50/50">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-naita-maroon to-rose-700 text-white flex items-center justify-center shadow">
                      <Compass className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-extrabold text-naita-ink">{t('about.visionTitle')}</h2>
                  </div>
                  <p className="text-base text-naita-muted italic leading-relaxed">
                    &ldquo;{t('about.visionText')}&rdquo;
                  </p>
                </div>
              </TiltCard>
              <TiltCard>
                <div className="institutional-card border-t-4 border-t-naita-gold p-7 h-full bg-gradient-to-br from-white via-white to-amber-50/50">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-naita-gold to-amber-600 text-naita-ink flex items-center justify-center shadow">
                      <Target className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-extrabold text-naita-ink">{t('about.missionTitle')}</h2>
                  </div>
                  <p className="text-base text-naita-muted italic leading-relaxed">
                    &ldquo;{t('about.missionText')}&rdquo;
                  </p>
                </div>
              </TiltCard>
            </div>
          </ScrollReveal>

          {/* Eye-Catching Colorful Core Values Cards */}
          <ScrollReveal>
            <div className="institutional-card p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <h3 className="text-xl font-extrabold text-naita-ink">Institutional Core Values</h3>
                <span className="text-xs font-bold text-naita-maroon bg-naita-maroon-tint px-3 py-1 rounded-full">
                  Guiding National Skills Excellence
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-sm">
                {CORE_VALUES.map((val) => (
                  <TiltCard key={val.title}>
                    <div className="h-full rounded-2xl bg-white border border-naita-border overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300">
                      <div className={`h-2 w-full bg-gradient-to-r ${val.accent}`} />
                      <div className="p-5">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold text-white bg-gradient-to-r ${val.accent} mb-3`}
                        >
                          {val.badge}
                        </span>
                        <p className="font-extrabold text-naita-ink mb-1.5">{val.title}</p>
                        <p className="text-xs text-naita-muted leading-relaxed">{val.desc}</p>
                      </div>
                    </div>
                  </TiltCard>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      )}

      {activeTab === 'mandate' && (
        <div className="max-w-7xl mx-auto px-4 py-10 space-y-6 animate-fade-up">
          {/* Quick Search Filter for Legal Clauses */}
          <div className="institutional-card p-4 flex flex-wrap items-center gap-3">
            <Search className="w-4 h-4 text-naita-maroon shrink-0" />
            <input
              type="text"
              value={mandateFilter}
              onChange={(e) => setMandateFilter(e.target.value)}
              placeholder="Filter statutory objectives & powers (e.g. apprentice, trade tests, instructors, Minister)..."
              className="flex-1 min-w-[220px] text-sm outline-none bg-transparent"
            />
            {mandateFilter && (
              <button
                type="button"
                onClick={() => setMandateFilter('')}
                className="text-xs font-bold text-naita-maroon hover:underline cursor-pointer"
              >
                Clear Filter
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="institutional-card p-6 sm:p-8 border-t-4 border-t-naita-maroon">
              <h2 className="text-xl font-extrabold text-naita-ink mb-4 flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-naita-maroon" />
                <span>Statutory Objectives (Para. 37(1) of Act)</span>
              </h2>
              <ul className="space-y-3 text-sm text-naita-muted">
                {filteredObjectives.map((obj) => (
                  <li
                    key={obj.id}
                    className="flex items-start gap-3 p-3.5 rounded-xl bg-naita-surface border border-naita-border hover:border-naita-maroon/50 hover:bg-white transition"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-naita-maroon to-naita-gold mt-1.5 shrink-0" />
                    <span>{obj.description}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="institutional-card p-6 sm:p-8 border-t-4 border-t-naita-blue">
              <h2 className="text-xl font-extrabold text-naita-ink mb-4 flex items-center gap-2">
                <Scale className="w-6 h-6 text-naita-blue" />
                <span>Powers of the Authority</span>
              </h2>
              <ol className="space-y-3 text-sm text-naita-muted">
                {filteredPowers.map((power, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 p-3.5 rounded-xl bg-naita-surface border border-naita-border hover:border-naita-blue/50 hover:bg-white transition"
                  >
                    <span className="w-6 h-6 rounded-full bg-naita-blue text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <span>{power}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'quality' && (
        <div className="max-w-7xl mx-auto px-4 py-10 space-y-8 animate-fade-up">
          <div>
            <h2 className="text-2xl font-extrabold text-naita-ink mb-5 flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-naita-maroon" />
              <span>Official Quality Policy</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[...QUALITY_PILLARS, activeQualityPolicy].filter(Boolean).map((p, idx) => (
                <TiltCard key={idx}>
                  <div className="institutional-card p-6 text-sm text-naita-muted leading-relaxed border-t-4 border-t-naita-maroon h-full bg-gradient-to-br from-white to-amber-50/30">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-naita-maroon text-white text-xs font-bold uppercase mb-3">
                      Commitment Pillar {idx + 1}
                    </span>
                    <p>{p}</p>
                  </div>
                </TiltCard>
              ))}
            </div>
          </div>

          <div className="institutional-card p-6 sm:p-8 border-t-4 border-t-naita-gold">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-extrabold text-naita-ink flex items-center gap-2">
                  <Award className="w-5 h-5 text-naita-maroon" />
                  <span>Annual Reports &amp; Official Act</span>
                </h2>
                <p className="text-sm text-naita-muted">Official NAITA publications in Sinhala, Tamil, and English</p>
              </div>
              <Link to="/downloads" className="btn-shimmer px-4 py-2 rounded-xl bg-naita-maroon text-white text-xs font-bold">
                Visit Full Download Centre →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {annualReports.map((rep) => (
                <a
                  key={rep.id}
                  href={rep.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 rounded-xl bg-naita-surface border border-naita-border hover:border-naita-maroon hover:bg-white hover:shadow-md flex items-center justify-between gap-3 transition-all"
                >
                  <div>
                    <p className="text-sm font-bold text-naita-ink">{rep.title}</p>
                    <p className="text-xs text-naita-muted mt-0.5">
                      {rep.language} • {rep.file_format}
                    </p>
                  </div>
                  <Download className="w-4 h-4 text-naita-maroon shrink-0" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Explore National Institutes Strip */}
          <div className="rounded-2xl bg-gradient-to-r from-naita-maroon via-[#6F1722] to-[#00558B] text-white p-7 flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg">
            <div className="flex items-center gap-3">
              <Building2 className="w-9 h-9 text-naita-gold shrink-0" />
              <div>
                <h3 className="text-lg font-extrabold">Explore NAITA Island-Wide Training Network</h3>
                <p className="text-xs text-white/85">
                  Find accredited National Institutes, District Offices, and Workshops near you.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to="/institutions" className="btn-shimmer px-4 py-2.5 rounded-xl bg-naita-gold text-naita-ink text-xs font-extrabold">
                Explore Map &amp; Centres →
              </Link>
              <Link to="/courses" className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition">
                Browse Courses
              </Link>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};
