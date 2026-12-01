import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Filter, Search, RotateCcw, Info, Sparkles, GitCompare, X, Bookmark } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';
import { CourseCard } from '../components/common/CourseCard';
import { api } from '../services/api';
import { Course, CourseCategory, TrainingInstitution } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { useSavedCourses } from '../context/SavedCoursesContext';
import {
  getLocalizedCourse,
  getLocalizedSectorName,
  localizeCourseRequirements,
  localizeDuration,
  localizeNvqLevel,
} from '../i18n/contentTranslations';

export const CoursesDirectoryPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<CourseCategory[]>([]);
  const [institutions, setInstitutions] = useState<TrainingInstitution[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [compareList, setCompareList] = useState<Course[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const { savedIds } = useSavedCourses();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [nvq, setNvq] = useState(searchParams.get('nvq') || 'all');
  const [district, setDistrict] = useState(searchParams.get('district') || 'all');
  const [institution, setInstitution] = useState(searchParams.get('institution') || '');
  const [trainingType, setTrainingType] = useState(searchParams.get('training_type') || 'all');
  const [duration, setDuration] = useState(searchParams.get('duration') || 'all');
  const [fee, setFee] = useState(searchParams.get('fee') || 'all');
  const [availability, setAvailability] = useState(searchParams.get('availability') || 'all');

  useEffect(() => {
    api.getCategories().then(setCategories).catch(console.error);
    api
      .getInstitutions()
      .then((res) => {
        setInstitutions(res.results);
        setDistricts(res.districts.map((d: any) => d.name));
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (q) params.q = q;
    if (category) params.category = category;
    if (nvq !== 'all') params.nvq = nvq;
    if (district !== 'all') params.district = district;
    if (institution) params.institution = institution;
    if (trainingType !== 'all') params.training_type = trainingType;
    if (duration !== 'all') params.duration = duration;
    if (fee !== 'all') params.fee = fee;
    if (availability !== 'all') params.availability = availability;

    api
      .getCourses(params)
      .then((res) => setCourses(res.results))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [q, category, nvq, district, institution, trainingType, duration, fee, availability]);

  const resetFilters = () => {
    setQ('');
    setCategory('');
    setNvq('all');
    setDistrict('all');
    setInstitution('');
    setTrainingType('all');
    setDuration('all');
    setFee('all');
    setAvailability('all');
    setSearchParams({});
  };

  const toggleCompare = (course: Course) => {
    setCompareList((prev) => {
      if (prev.some((c) => c.id === course.id)) {
        return prev.filter((c) => c.id !== course.id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), course];
      }
      return [...prev, course];
    });
  };

  const quickPresets = [
    { label: lang === 'si' ? 'සියලු පාඨමාලා' : lang === 'ta' ? 'அனைத்துப் பாடநெறிகள்' : 'All Programmes', active: !category && nvq === 'all' && availability === 'all', onClick: resetFilters },
    { label: lang === 'si' ? 'අයදුම් විවෘතයි' : lang === 'ta' ? 'விண்ணப்பம் திறந்துள்ளது' : 'Open Now', active: availability === 'open', onClick: () => setAvailability(availability === 'open' ? 'all' : 'open') },
    { label: lang === 'si' ? 'NVQ මට්ටම 4' : lang === 'ta' ? 'NVQ நிலை 4' : 'NVQ Level 4', active: nvq === 'nvq4', onClick: () => setNvq(nvq === 'nvq4' ? 'all' : 'nvq4') },
    { label: lang === 'si' ? 'තොරතුරු තාක්ෂණ' : lang === 'ta' ? 'ICT மற்றும் டிஜிட்டல்' : 'ICT & Digital', active: category === '8', onClick: () => setCategory(category === '8' ? '' : '8') },
    { label: lang === 'si' ? 'මෝටර් රථ' : lang === 'ta' ? 'வாகனத் துறை' : 'Automobile', active: category === '1', onClick: () => setCategory(category === '1' ? '' : '1') },
    { label: lang === 'si' ? 'විදුලි හා සූර්ය' : lang === 'ta' ? 'மின்சாரம் & சூரிய சக்தி' : 'Electrical & Solar', active: category === '6', onClick: () => setCategory(category === '6' ? '' : '6') },
    { label: lang === 'si' ? 'සෞඛ්‍ය සේවා' : lang === 'ta' ? 'சுகாதார சேவை' : 'Health & Care', active: category === '3', onClick: () => setCategory(category === '3' ? '' : '3') },
    { label: lang === 'si' ? 'හෝටල් සහ සූපවේදය' : lang === 'ta' ? 'ஹோட்டல் & சமையல்' : 'Hotel & Cookery', active: category === '5', onClick: () => setCategory(category === '5' ? '' : '5') },
  ];

  return (
    <Layout breadcrumbs={[{ label: t('nav.courses') }]}>
      <SeoHead
        title="Complete Vocational Course Directory — NAITA Sri Lanka"
        description="Search and filter official NAITA vocational training courses, NVQ Level 3 & 4 programmes, apprenticeships, entry qualifications, and training locations across Sri Lanka."
        canonicalPath="/courses"
      />

      <section className="bg-gradient-to-r from-naita-maroon via-naita-maroon-dark to-[#0068A8] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-naita-gold text-naita-ink text-xs font-extrabold mb-3">
              <Sparkles className="w-3.5 h-3.5" /> INTERACTIVE COURSE EXPLORER
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold mb-2">{t('courses.title')}</h1>
            <p className="text-sm sm:text-base text-white/90 max-w-3xl">{t('courses.subtitle')}</p>
          </div>
          {compareList.length > 0 && (
            <button
              type="button"
              onClick={() => setShowCompareModal(true)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-naita-gold text-naita-ink font-extrabold text-xs shadow-lg shrink-0"
            >
              <GitCompare className="w-4 h-4" />
              <span>Compare Selected ({compareList.length}/3)</span>
            </button>
          )}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* 1-Click Student Quick Filter Chips */}
        <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-naita-muted mr-1">
                {lang === 'si' ? 'ඉක්මන් පෙරහන්:' : lang === 'ta' ? 'விரைவு வடிகட்டிகள்:' : 'Quick Filters:'}
              </span>
          {quickPresets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setSavedOnly(false);
                preset.onClick();
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
                !savedOnly && preset.active
                  ? 'bg-naita-maroon text-white shadow-sm'
                  : 'bg-white border border-naita-border text-naita-ink hover:border-naita-maroon hover:text-naita-maroon'
              }`}
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSavedOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
              savedOnly
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-white border border-rose-200 text-rose-700 hover:border-rose-500'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5 fill-current" />
            <span>Saved ({savedIds.length})</span>
          </button>
        </div>

        {/* Portfolio Transparency Notice */}
        <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-950">
          <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <p>
            <strong>Official Catalogue Notice:</strong> Currently displaying the <strong>21 core programmes</strong> published in NAITA’s digital course registry (click the compare icon on any card to compare up to 3 courses side-by-side). NAITA’s nationwide training portfolio encompasses <strong>142 trades and specialized institute programmes</strong>.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          {/* Sidebar Filters */}
          <aside className="bg-white border border-naita-border rounded-2xl p-5 space-y-4 lg:sticky lg:top-24 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-naita-border">
              <h2 className="text-sm font-bold text-naita-ink flex items-center gap-2">
                <Filter className="w-4 h-4 text-naita-maroon" />
                <span>{lang === 'si' ? 'පාඨමාලා පෙරහන' : lang === 'ta' ? 'பாடநெறி வடிகட்டி' : 'Filter Courses'}</span>
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-naita-maroon hover:underline inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> {lang === 'si' ? 'යළි සකසන්න' : lang === 'ta' ? 'மீட்டமை' : 'Reset'}
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-naita-ink mb-1">Course Name / Code</label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-naita-muted absolute left-3 top-3" />
                <input
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search courses..."
                  className="w-full pl-8 pr-3 py-2 text-xs border border-naita-border rounded-lg bg-naita-surface focus:bg-white focus:border-naita-maroon focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-naita-ink mb-1">Industry Sector</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-naita-border rounded-lg bg-naita-surface"
              >
                <option value="">All 11 Sectors</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {getLocalizedSectorName(c, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-naita-ink mb-1">District</label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-naita-border rounded-lg bg-naita-surface"
              >
                <option value="all">All Districts (Island-wide)</option>
                {districts.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-naita-ink mb-1">Training Institution</label>
              <select
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-naita-border rounded-lg bg-naita-surface"
              >
                <option value="">All Institutes & Centres</option>
                {institutions.map((ins) => (
                  <option key={ins.id} value={ins.id}>{ins.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-naita-ink mb-1">NVQ Level</label>
              <select
                value={nvq}
                onChange={(e) => setNvq(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-naita-border rounded-lg bg-naita-surface"
              >
                <option value="all">All Levels</option>
                <option value="nvq3">NVQ Level 3</option>
                <option value="nvq4">NVQ Level 4</option>
                <option value="both">NVQ Level 3 & 4</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-naita-ink mb-1">Course Duration</label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-naita-border rounded-lg bg-naita-surface"
              >
                <option value="all">Any Duration</option>
                <option value="short">Up to 6 Months</option>
                <option value="medium">7 – 18 Months</option>
                <option value="long">Over 18 Months</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-naita-ink mb-1">Training Methodology</label>
              <select
                value={trainingType}
                onChange={(e) => setTrainingType(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-naita-border rounded-lg bg-naita-surface"
              >
                <option value="all">All Methodologies</option>
                <option value="ebt">Enterprise-Based Training (EBT)</option>
                <option value="ibt">Institution-Based Training (IBT)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-naita-ink mb-1">Fee Status</label>
              <select
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-naita-border rounded-lg bg-naita-surface"
              >
                <option value="all">All Courses</option>
                <option value="verified">Verified Fee Published</option>
                <option value="pending">Fee Pending Official Confirmation</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-naita-ink mb-1">Application Availability</label>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-naita-border rounded-lg bg-naita-surface"
              >
                <option value="all">All Intakes</option>
                <option value="open">Open for Registration</option>
                <option value="closed">Currently Closed</option>
              </select>
            </div>
          </aside>

          {/* Results Grid */}
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-naita-ink">
                Showing <span className="text-naita-maroon font-extrabold">{courses.length}</span> official training programme{courses.length === 1 ? '' : 's'}
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="h-80 rounded-xl bg-white border border-naita-border animate-pulse" />
                ))}
              </div>
            ) : courses.length === 0 ? (
              <div className="bg-white border border-naita-border rounded-xl p-12 text-center">
                <p className="text-base font-bold text-naita-ink mb-2">No courses matched your selected filters</p>
                <p className="text-sm text-naita-muted mb-4">Try clearing one or more filters to view all available NAITA courses.</p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 rounded-lg bg-naita-maroon text-white text-sm font-semibold"
                >
                  Show All Courses
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 animate-fade-up">
                {(savedOnly ? courses.filter((c) => savedIds.includes(c.id)) : courses).map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    isCompared={compareList.some((c) => c.id === course.id)}
                    onToggleCompare={toggleCompare}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Side-by-Side Course Comparison Modal */}
      {showCompareModal && compareList.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowCompareModal(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[85vh] overflow-auto p-6 shadow-2xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-naita-border mb-4">
              <h2 className="text-lg font-extrabold text-naita-ink flex items-center gap-2">
                <GitCompare className="w-5 h-5 text-naita-maroon" />
                <span>Side-by-Side Course Comparison</span>
              </h2>
              <button type="button" onClick={() => setShowCompareModal(false)} className="p-1.5 rounded-lg hover:bg-stone-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border border-naita-border">
                <thead>
                  <tr className="bg-naita-surface border-b border-naita-border">
                    <th className="p-3 font-bold">Attribute</th>
                    {compareList.map((c) => (
                      <th key={c.id} className="p-3 font-extrabold text-naita-maroon">
                        {getLocalizedCourse(c, lang).title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-naita-border">
                  <tr>
                    <td className="p-3 font-bold bg-naita-surface">Sector</td>
                    {compareList.map((c) => (
                      <td key={c.id} className="p-3">{getLocalizedCourse(c, lang).sector}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-bold bg-naita-surface">{t('course.nvqLevel')}</td>
                    {compareList.map((c) => (
                      <td key={c.id} className="p-3 font-semibold">{localizeNvqLevel(c.nvq_level, lang)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-bold bg-naita-surface">{t('course.duration')}</td>
                    {compareList.map((c) => (
                      <td key={c.id} className="p-3">{localizeDuration(c.duration_display, lang)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-bold bg-naita-surface">{lang === 'si' ? 'ඇතුළත් වීමේ සුදුසුකම්' : lang === 'ta' ? 'நுழைவுத் தகுதிகள்' : 'Entry Requirements'}</td>
                    {compareList.map((c) => (
                      <td key={c.id} className="p-3">{localizeCourseRequirements(c.requirements || [], lang).join('; ') || t('course.reqPending')}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-bold bg-naita-surface">{lang === 'si' ? 'ක්‍රියාව' : lang === 'ta' ? 'செயல்' : 'Action'}</td>
                    {compareList.map((c) => (
                      <td key={c.id} className="p-3">
                        <Link
                          to={`/register?courseId=${c.id}`}
                          className="inline-block px-3 py-1.5 rounded-lg bg-naita-maroon text-white font-bold"
                        >
                          {t('course.applyOnline')}
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};
