import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  Globe2,
  GraduationCap,
  HelpCircle,
  MapPin,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';
import { VerificationBadge } from '../components/common/VerificationBadge';
import { getSectorVisual } from '../components/common/SectorTheme';
import {
  COURSE_DETAIL_UI,
  getCourseExtendedLocalization,
  getLocalizedCourse,
  localizeCourseFeatures,
  localizeCourseRequirements,
  localizeDistricts,
  localizeDuration,
  localizeDurationUnit,
  localizeNvqLevel,
  localizeStudyMode,
} from '../i18n/contentTranslations';
import { api } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';

export const CourseDetailPage: React.FC = () => {
  const { id } = useParams();
  const { lang, t } = useLanguage();
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTrack, setSelectedTrack] = useState<'nvq3' | 'nvq4'>('nvq3');
  const [qualCheck, setQualCheck] = useState<'ol' | 'al' | 'grade8' | ''>('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api
      .getCourse(id)
      .then((c) => {
        setCourse(c);
        if (!c.nvq3_duration && c.nvq4_duration) setSelectedTrack('nvq4');
      })
      .catch((e) => setError(e.message || 'Course not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-naita-muted">
          Loading course curriculum &amp; details...
        </div>
      </Layout>
    );
  }

  if (error || !course) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-naita-ink mb-2">Course Not Found</h1>
          <p className="text-sm text-naita-muted mb-6">{error}</p>
          <Link to="/courses" className="px-5 py-2.5 rounded-lg bg-naita-maroon text-white text-sm font-semibold">
            Return to Course Directory
          </Link>
        </div>
      </Layout>
    );
  }

  const ui = COURSE_DETAIL_UI[lang] || COURSE_DETAIL_UI.en;
  const loc = getLocalizedCourse(course, lang);
  const visual = getSectorVisual(course.category_name || course.category_id);
  const locations: any[] = course.available_institutions || [];

  const localizedFeatures = localizeCourseFeatures(course.features || [], lang);
  const localizedRequirements = localizeCourseRequirements(course.requirements || [], lang);
  const localizedDuration = localizeDuration(course.duration_display, lang);
  const localizedDistricts = localizeDistricts(course.available_districts || [], lang);
  const localizedNvq = localizeNvqLevel(course.nvq_level, lang);
  const localizedMode = localizeStudyMode(course.study_mode, lang);
  const ext = getCourseExtendedLocalization(course, loc, lang);

  return (
    <Layout breadcrumbs={[{ label: t('nav.courses'), to: '/courses' }, { label: loc.title }]}>
      <SeoHead
        title={`${loc.title} (${course.code || 'NAITA'}) — NAITA`}
        description={loc.description}
        canonicalPath={`/courses/${course.id}`}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Course',
          name: loc.title,
          courseCode: course.code,
          description: loc.description,
          provider: {
            '@type': 'GovernmentOrganization',
            name: 'National Apprentice and Industrial Training Authority (NAITA)',
          },
        }}
      />

      {/* Interactive Hero Banner */}
      <section className="relative bg-naita-maroon-dark text-white overflow-hidden">
        <img
          src={course.background_image || course.thumbnail || '/naita-assets/Training1.jpg'}
          alt={loc.title}
          className="animate-ken-burns absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#4B0E16]/95 via-[#6E1621]/85 to-[#00558B]/65" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 py-12 lg:py-16 animate-fade-up">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-3 py-1 rounded-full bg-naita-gold text-naita-ink text-xs font-extrabold">
              {localizedNvq}
            </span>
            {course.code && (
              <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-white text-xs font-mono">
                {course.code}
              </span>
            )}
            <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold">
              {course.current_intake || '2026 Intake'}
            </span>
          </div>
          <p className="text-xs uppercase tracking-wider text-naita-gold font-bold mb-1">{loc.sector}</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-4 max-w-4xl">{loc.title}</h1>
          <p className="text-base text-white/90 max-w-3xl leading-relaxed mb-6">{loc.description}</p>

          <div className="flex flex-wrap gap-3">
            {course.application_open ? (
              <Link
                to={`/register?courseId=${course.id}`}
                className="btn-shimmer inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-naita-gold hover:bg-amber-300 text-naita-ink font-extrabold text-sm shadow-lg"
              >
                <GraduationCap className="w-4 h-4" />
                <span>{ui.applyNowBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <span className="px-5 py-3 rounded-xl bg-stone-700 text-white text-sm font-semibold">
                {ui.closedBtn}
              </span>
            )}
            <Link
              to="/institutions"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold backdrop-blur-sm transition"
            >
              <MapPin className="w-4 h-4 text-naita-gold" />
              <span>{ui.exploreBtn}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Section Jump Navigation */}
      <div className="bg-white/95 backdrop-blur-md border-b border-naita-border sticky top-[100px] sm:top-[116px] z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-2 overflow-x-auto text-xs font-bold">
          {[
            ['#overview', ui.navOverview],
            ['#curriculum', ui.navCurriculum],
            ['#entry', ui.navEligibility],
            ['#fees', ui.navFees],
            ['#locations', ui.navLocations],
            ['#careers', ui.navCareers],
            ['#faqs', ui.navFaqs],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="px-3 py-1.5 rounded-full bg-naita-surface hover:bg-naita-maroon hover:text-white text-naita-ink transition whitespace-nowrap"
            >
              {label}
            </a>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Main 14-Section Detailed Curriculum */}
        <div className="lg:col-span-2 space-y-8">
          {/* 1 & 2 */}
          <section id="overview" className="institutional-card p-6 sm:p-7 scroll-mt-40">
            <h2 className="text-xl font-extrabold text-naita-ink mb-3 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-naita-maroon" />
              <span>{ui.sec1}</span>
            </h2>
            <p className="text-sm text-naita-muted leading-relaxed mb-4">{loc.description}</p>
            <div className={`p-4 rounded-xl ${visual.badgeBg} border border-naita-border`}>
              <h3 className={`text-sm font-bold ${visual.badgeText} mb-1.5`}>{ui.sec2Title}</h3>
              <p className="text-xs text-naita-ink leading-relaxed">{ui.sec2Body}</p>
            </div>
          </section>

          {/* 3. What You Will Learn */}
          <section id="curriculum" className="institutional-card p-6 sm:p-7 scroll-mt-40">
            <h2 className="text-xl font-extrabold text-naita-ink mb-4">{ui.sec3}</h2>
            {localizedFeatures.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                {localizedFeatures.map((feat, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2.5 p-3.5 rounded-xl bg-naita-surface border border-naita-border hover:border-naita-maroon transition text-sm text-naita-ink"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="font-medium">{feat}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-naita-muted">{ui.syllabusPending}</p>
            )}
            <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-naita-muted flex items-center justify-between gap-3">
              <span>{course.syllabus_url ? ui.syllabusAvailable : ui.syllabusPending}</span>
              {course.syllabus_url && (
                <a
                  href={course.syllabus_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-naita-maroon hover:underline shrink-0"
                >
                  {ui.syllabusDownload}
                </a>
              )}
            </div>
          </section>

          {/* 4. Entry Qualifications + Interactive Eligibility Check */}
          <section id="entry" className="institutional-card p-6 sm:p-7 scroll-mt-40">
            <h2 className="text-xl font-extrabold text-naita-ink mb-4">{ui.sec4}</h2>
            {localizedRequirements.length > 0 ? (
              <ul className="space-y-2.5 text-sm text-naita-muted mb-5">
                {localizedRequirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-naita-maroon shrink-0 mt-0.5" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 p-3 rounded-lg mb-5">
                {t('course.reqPending')}
              </p>
            )}

            {/* Student Interactive Quick Self-Check */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-naita-maroon-tint to-naita-gold-tint/50 border border-naita-maroon/20">
              <p className="text-xs font-extrabold text-naita-maroon flex items-center gap-1.5 mb-2">
                <Sparkles className="w-4 h-4" /> {ui.selfCheckPrompt}
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  ['grade8', ui.grade8Btn],
                  ['ol', ui.olBtn],
                  ['al', ui.alBtn],
                ].map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setQualCheck(val as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      qualCheck === val
                        ? 'bg-naita-maroon text-white'
                        : 'bg-white border border-naita-border text-naita-ink'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {qualCheck && (
                <p className="mt-2.5 text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg animate-fade-up">
                  {qualCheck === 'al' || qualCheck === 'ol' ? ui.selfCheckPass : ui.selfCheckAlt}
                </p>
              )}
            </div>
          </section>

          {/* 5. Interactive Duration Track Selector & 6. Transparent Course Fees */}
          <section id="fees" className="institutional-card p-6 sm:p-7 space-y-6 scroll-mt-40">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h2 className="text-xl font-extrabold text-naita-ink flex items-center gap-2">
                  <Clock className="w-5 h-5 text-naita-maroon" />
                  <span>{ui.sec5}</span>
                </h2>
                {course.nvq3_duration && course.nvq4_duration && (
                  <div className="flex rounded-lg border border-naita-border p-0.5 bg-naita-surface text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setSelectedTrack('nvq3')}
                      className={`px-3 py-1 rounded-md transition cursor-pointer ${
                        selectedTrack === 'nvq3' ? 'bg-naita-maroon text-white' : 'text-naita-muted'
                      }`}
                    >
                      NVQ 3
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedTrack('nvq4')}
                      className={`px-3 py-1 rounded-md transition cursor-pointer ${
                        selectedTrack === 'nvq4' ? 'bg-naita-maroon text-white' : 'text-naita-muted'
                      }`}
                    >
                      NVQ 4
                    </button>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                <div className="p-4 rounded-xl bg-naita-surface border border-naita-border">
                  <p className="text-xs text-naita-muted">{ui.publishedDuration}</p>
                  <p className="font-extrabold text-naita-ink mt-1">{localizedDuration}</p>
                </div>
                {course.nvq3_duration && (
                  <div
                    className={`p-4 rounded-xl border transition ${
                      selectedTrack === 'nvq3'
                        ? 'bg-naita-maroon-tint border-naita-maroon'
                        : 'bg-naita-surface border-naita-border'
                    }`}
                  >
                    <p className="text-xs text-naita-muted">{ui.nvq3Track}</p>
                    <p className="font-extrabold text-naita-ink mt-1">
                      {course.nvq3_duration} {localizeDurationUnit(course.nvq3_duration_unit, lang)}
                    </p>
                  </div>
                )}
                {course.nvq4_duration && (
                  <div
                    className={`p-4 rounded-xl border transition ${
                      selectedTrack === 'nvq4'
                        ? 'bg-naita-maroon-tint border-naita-maroon'
                        : 'bg-naita-surface border-naita-border'
                    }`}
                  >
                    <p className="text-xs text-naita-muted">{ui.nvq4Track}</p>
                    <p className="font-extrabold text-naita-ink mt-1">
                      {course.nvq4_duration} {localizeDurationUnit(course.nvq4_duration_unit, lang)}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-naita-border">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h2 className="text-xl font-extrabold text-naita-ink">{ui.sec6}</h2>
                <VerificationBadge
                  status={course.fee_verified ? 'verified' : 'pending_verification'}
                  label={course.fee_verified ? ui.feeVerified : ui.feePendingBadge}
                />
              </div>

              {!course.fee_verified && (
                <div className="mb-4 p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-950">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <p>{t('course.feePending')}</p>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-sm border border-naita-border rounded-xl overflow-hidden">
                  <tbody className="divide-y divide-naita-border">
                    <tr>
                      <td className="px-4 py-3 font-semibold bg-naita-surface w-1/2">{ui.tuitionRow}</td>
                      <td className="px-4 py-3">{course.fee_verified ? course.fee_display : t('course.feePending')}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-semibold bg-naita-surface">{ui.regRow}</td>
                      <td className="px-4 py-3">{course.registration_fee_display || ui.examFallback}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-semibold bg-naita-surface">{ui.examRow}</td>
                      <td className="px-4 py-3">{course.exam_fee_display || ui.examFallback}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-semibold bg-naita-surface">{ui.installmentRow}</td>
                      <td className="px-4 py-3">{course.installment_info || ui.installmentFallback}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* 7 & 8 */}
          <section id="locations" className="institutional-card p-6 sm:p-7 space-y-6 scroll-mt-40">
            <div>
              <h2 className="text-xl font-extrabold text-naita-ink mb-2 flex items-center gap-2">
                <Award className="w-5 h-5 text-naita-maroon" />
                <span>{ui.sec7}</span>
              </h2>
              <p className="text-sm text-naita-muted leading-relaxed">{ext.certificationText}</p>
            </div>

            <div className="pt-4 border-t border-naita-border">
              <h2 className="text-xl font-extrabold text-naita-ink mb-3 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-naita-maroon" />
                <span>{ui.sec8}</span>
              </h2>
              <p className="text-sm text-naita-muted mb-3">
                <strong>{ui.availableDistrictsLabel}</strong> {localizedDistricts.join(', ')}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {locations.slice(0, 6).map((inst) => (
                  <Link
                    key={inst.id}
                    to={`/institutions/${inst.id}`}
                    className="p-3 rounded-xl bg-naita-surface border border-naita-border hover:border-naita-maroon transition"
                  >
                    <p className="font-bold text-naita-ink">{inst.name}</p>
                    <p className="text-naita-muted">
                      {inst.district} • {inst.email}
                    </p>
                  </Link>
                ))}
              </div>
              <Link to="/institutions" className="inline-block mt-3 text-xs font-bold text-naita-maroon hover:underline">
                {ui.viewAllCentres}
              </Link>
            </div>
          </section>

          {/* 9, 10, 11 */}
          <section id="careers" className="institutional-card p-6 sm:p-7 space-y-6 scroll-mt-40">
            <div>
              <h2 className="text-xl font-extrabold text-naita-ink mb-3 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-naita-maroon" />
                <span>{ui.sec9}</span>
              </h2>
              <ul className="space-y-2 text-sm text-naita-muted">
                {ext.localCareers.map((p, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-naita-border">
              <h2 className="text-xl font-extrabold text-naita-ink mb-2 flex items-center gap-2">
                <Globe2 className="w-5 h-5 text-naita-blue" />
                <span>{ui.sec10}</span>
              </h2>
              <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-naita-muted mb-3">
                {ui.intlDisclaimer}
              </div>
              <ul className="space-y-2 text-sm text-naita-muted">
                {ext.intlCareers.map((p, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-naita-blue shrink-0 mt-0.5" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-naita-border">
              <h2 className="text-xl font-extrabold text-naita-ink mb-3 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-naita-maroon" />
                <span>{ui.sec11}</span>
              </h2>
              <ul className="space-y-2 text-sm text-naita-muted">
                {ext.careerDev.map((p, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-naita-maroon shrink-0 mt-0.5" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 12 & 13 */}
          <section id="faqs" className="institutional-card p-6 sm:p-7 space-y-6 scroll-mt-40">
            <div>
              <h2 className="text-xl font-extrabold text-naita-ink mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5 text-naita-maroon" />
                <span>{ui.sec12}</span>
              </h2>
              <ol className="list-decimal list-inside space-y-2 text-sm text-naita-muted">
                <li>{ui.step1}</li>
                <li>{ui.step2}</li>
                <li>{ui.step3}</li>
                <li>{ui.step4}</li>
              </ol>
            </div>

            <div className="pt-4 border-t border-naita-border">
              <h2 className="text-xl font-extrabold text-naita-ink mb-3 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-naita-maroon" />
                <span>{ui.sec13}</span>
              </h2>
              <div className="space-y-3">
                {ext.faqs.map((f: any, idx: number) => (
                  <div key={idx} className="p-4 rounded-xl bg-naita-surface border border-naita-border">
                    <p className="text-sm font-bold text-naita-ink mb-1">{f.q}</p>
                    <p className="text-xs text-naita-muted">{f.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Sticky Sidebar: 14. Online Application CTA */}
        <aside className="lg:sticky lg:top-36 space-y-5">
          <div className="bg-white border-2 border-naita-maroon rounded-2xl p-6 shadow-md">
            <h3 className="text-lg font-extrabold text-naita-ink mb-1">{ui.sec14Title}</h3>
            <p className="text-xs text-naita-muted mb-5">
              {ui.sec14Sub} {loc.title}
            </p>
            <div className="space-y-3 text-xs border-y border-naita-border py-4 mb-5">
              <div className="flex justify-between gap-2">
                <span className="text-naita-muted">{ui.certLabel}</span>
                <span className="font-bold text-naita-ink text-right">{localizedNvq}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-naita-muted">{ui.durationLabel}</span>
                <span className="font-bold text-naita-ink text-right">{localizedDuration}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-naita-muted">{ui.regLabel}</span>
                <span className="font-bold text-naita-ink text-right">
                  {course.registration_fee_display || ui.examFallback}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-naita-muted">{ui.modeLabel}</span>
                <span className="font-bold text-naita-ink text-right">{localizedMode}</span>
              </div>
            </div>
            {course.application_open ? (
              <Link
                to={`/register?courseId=${course.id}`}
                className="btn-shimmer w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-naita-maroon to-naita-maroon-light text-white font-extrabold text-sm"
              >
                <span>{ui.applyNowSide}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <div className="text-center py-3 rounded-xl bg-stone-100 text-stone-600 text-sm font-semibold">
                {ui.closedBtn}
              </div>
            )}
            <Link
              to="/application-status"
              className="mt-3 block w-full text-center py-2.5 rounded-xl border border-naita-border text-xs font-semibold text-naita-ink hover:border-naita-maroon transition"
            >
              {ui.trackStatusSide}
            </Link>
          </div>
        </aside>
      </div>
    </Layout>
  );
};
